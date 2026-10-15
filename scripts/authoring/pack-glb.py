#!/usr/bin/env python3
"""
Packs a glTF/GLB into a small self-contained GLB for the Personagem screen.

* keeps only the animations named with --anim (all others are dropped);
* drops the mesh of the nodes named with --drop-mesh (the node stays, as an attachment point);
* embeds external .bin and image files;
* rewrites every kept accessor into its own tightly packed bufferView, so the
  bytes of dropped animations and meshes leave the file.

Standard library only. Used for the KayKit Adventurers pack (CC0):
  python3 scripts/authoring/pack-glb.py Knight.glb out/knight.glb --anim Idle --drop-mesh Badge_Shield ...
  python3 scripts/authoring/pack-glb.py Mage.glb out/parts-mage.glb --keep-mesh Mage_Hat --keep-mesh Mage_Cape
"""
import argparse
import json
import os
import struct

COMPONENT_SIZE = {5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4}
TYPE_COUNT = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT2': 4, 'MAT3': 9, 'MAT4': 16}


def read(path):
    raw = open(path, 'rb').read()
    if raw[:4] == b'glTF':
        json_len = struct.unpack('<I', raw[12:16])[0]
        doc = json.loads(raw[20:20 + json_len])
        rest = raw[20 + json_len:]
        bins = [rest[8:8 + struct.unpack('<I', rest[:4])[0]]] if rest else []
        return doc, bins
    doc = json.loads(raw)
    base = os.path.dirname(path)
    bins = [open(os.path.join(base, b['uri']), 'rb').read() for b in doc.get('buffers', [])]
    return doc, bins


def view_bytes(doc, bins, index):
    v = doc['bufferViews'][index]
    start = v.get('byteOffset', 0)
    return bins[v['buffer']][start:start + v['byteLength']], v


def accessor_bytes(doc, bins, acc):
    data, view = view_bytes(doc, bins, acc['bufferView'])
    elem = COMPONENT_SIZE[acc['componentType']] * TYPE_COUNT[acc['type']]
    stride = view.get('byteStride') or elem
    off = acc.get('byteOffset', 0)
    return b''.join(data[off + i * stride: off + i * stride + elem] for i in range(acc['count'])), view.get('target')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('src')
    ap.add_argument('dst')
    ap.add_argument('--anim', action='append', default=[])
    ap.add_argument('--drop-mesh', action='append', default=[])
    ap.add_argument('--keep-mesh', action='append', default=[], help='keep only these meshes (by node name)')
    a = ap.parse_args()
    doc, bins = read(a.src)

    doc['animations'] = [x for x in doc.get('animations', []) if x.get('name') in a.anim]
    if not doc['animations']:
        doc.pop('animations')
    # Matched by node name (mesh names in exported files are often generic).
    for n in doc.get('nodes', []):
        drop = n.get('name') in a.drop_mesh or (a.keep_mesh and n.get('name') not in a.keep_mesh)
        if 'mesh' in n and drop:
            del n['mesh']
            n.pop('skin', None)
    # With no skinned mesh left, the skin (and its inverse bind matrices) goes too.
    if doc.get('skins') and not any('skin' in n for n in doc.get('nodes', [])):
        doc.pop('skins')

    # Which accessors are still used.
    used = set()
    used_meshes = sorted({n['mesh'] for n in doc.get('nodes', []) if 'mesh' in n})
    for mi in used_meshes:
        for p in doc['meshes'][mi]['primitives']:
            used.update(p['attributes'].values())
            if 'indices' in p:
                used.add(p['indices'])
            for t in p.get('targets', []):
                used.update(t.values())
    for s in doc.get('skins', []):
        if 'inverseBindMatrices' in s:
            used.add(s['inverseBindMatrices'])
    for an in doc.get('animations', []):
        for smp in an['samplers']:
            used.update((smp['input'], smp['output']))

    # Repack: one bufferView per accessor, then the images.
    blob = bytearray()
    views, acc_map, accessors = [], {}, []

    def push(data, target=None):
        while len(blob) % 4:
            blob.append(0)
        v = {'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data)}
        if target:
            v['target'] = target
        blob.extend(data)
        views.append(v)
        return len(views) - 1

    for i in sorted(used):
        acc = dict(doc['accessors'][i])
        data, target = accessor_bytes(doc, bins, acc)
        acc['bufferView'] = push(data, target)
        acc.pop('byteOffset', None)
        acc_map[i] = len(accessors)
        accessors.append(acc)

    for img in doc.get('images', []):
        if 'uri' in img:
            path = os.path.join(os.path.dirname(a.src), img.pop('uri'))
            img['mimeType'] = 'image/png' if path.endswith('.png') else 'image/jpeg'
            img['bufferView'] = push(open(path, 'rb').read())
        else:
            data, _ = view_bytes(doc, bins, img['bufferView'])
            img['bufferView'] = push(data)

    remap = lambda i: acc_map[i]
    for mi in used_meshes:
        for p in doc['meshes'][mi]['primitives']:
            p['attributes'] = {k: remap(v) for k, v in p['attributes'].items()}
            if 'indices' in p:
                p['indices'] = remap(p['indices'])
            if 'targets' in p:
                p['targets'] = [{k: remap(v) for k, v in t.items()} for t in p['targets']]
    # Unused meshes stay as empty shells so mesh indices keep their meaning.
    for mi, m in enumerate(doc.get('meshes', [])):
        if mi not in used_meshes:
            m['primitives'] = []
    for s in doc.get('skins', []):
        if 'inverseBindMatrices' in s:
            s['inverseBindMatrices'] = remap(s['inverseBindMatrices'])
    for an in doc.get('animations', []):
        for smp in an['samplers']:
            smp['input'], smp['output'] = remap(smp['input']), remap(smp['output'])

    # A mesh with no primitives is invalid glTF: point those nodes at nothing.
    keep_mesh = [mi for mi in range(len(doc.get('meshes', []))) if mi in used_meshes]
    mesh_map = {old: new for new, old in enumerate(keep_mesh)}
    doc['meshes'] = [doc['meshes'][mi] for mi in keep_mesh]
    for n in doc.get('nodes', []):
        if 'mesh' in n:
            n['mesh'] = mesh_map[n['mesh']]

    doc['accessors'] = accessors
    doc['bufferViews'] = views
    while len(blob) % 4:
        blob.append(0)
    doc['buffers'] = [{'byteLength': len(blob)}]
    doc.setdefault('asset', {})['generator'] = 'DataQuest pack-glb.py'

    js = json.dumps(doc, separators=(',', ':')).encode()
    js += b' ' * (-len(js) % 4)
    out = struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(js) + 8 + len(blob))
    out += struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(blob), b'BIN\x00') + bytes(blob)
    os.makedirs(os.path.dirname(os.path.abspath(a.dst)), exist_ok=True)
    open(a.dst, 'wb').write(out)
    print(f'{a.dst}: {len(out) / 1024:.0f} KB, {len(accessors)} accessors, {len(doc.get("animations", []))} animations')


if __name__ == '__main__':
    main()
