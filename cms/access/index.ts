import type { Access, FieldAccess } from 'payload'

type Role = 'admin' | 'editor' | 'sales'

const roleOf = (user: unknown): Role | null =>
  user && typeof user === 'object' && 'role' in user ? ((user as { role: Role }).role ?? null) : null

export const anyone: Access = () => true
export const signedIn: Access = ({ req }) => Boolean(req.user)
export const isAdmin: Access = ({ req }) => roleOf(req.user) === 'admin'
export const canEdit: Access = ({ req }) => ['admin', 'editor'].includes(roleOf(req.user) ?? '')
export const canHandleEnquiries: Access = ({ req }) =>
  ['admin', 'sales'].includes(roleOf(req.user) ?? '')
export const isAdminField: FieldAccess = ({ req }) => roleOf(req.user) === 'admin'

/** Published documents for visitors, everything for signed-in staff. */
export const publishedOrStaff: Access = ({ req }) =>
  req.user ? true : { _status: { equals: 'published' } }
