import { createAccessControl } from "better-auth/plugins/access"
import { defaultStatements, userAc } from "better-auth/plugins/admin/access"

const statement = {
  ...defaultStatements
} as const

export const ac = createAccessControl(statement)

// Intentionally exclude destructive user/session permissions (delete, ban,
// impersonate, set-password). Admin only needs to bootstrap and inspect users.
export const ADMIN = ac.newRole({
  user: ["create", "list", "get", "set-role"]
})

export const USER = ac.newRole({
  ...userAc.statements
})

export const roles = {
  ADMIN,
  USER
}
