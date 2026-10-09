/**
 * Browser translators and some extensions (Google Translate, Grammarly, dark
 * mode tools) replace text nodes that React owns. React then calls
 * removeChild/insertBefore on a node that is no longer there and the whole app
 * crashes on the next navigation. Ignoring those impossible operations is the
 * workaround React's maintainers suggest (facebook/react#11538).
 */
export function installDomMutationGuard() {
  const { removeChild, insertBefore } = Node.prototype

  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) {
      console.warn('Ignored removeChild of a node moved by an extension or translator.')
      return child
    }
    return removeChild.call(this, child) as T
  }

  Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) {
      console.warn('Ignored insertBefore with a reference node moved by an extension or translator.')
      return node
    }
    return insertBefore.call(this, node, ref) as T
  }
}
