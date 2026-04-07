/**
 * Role-Based Access Control (RBAC) for NeuroCode AI
 * Phase 4: User roles and permissions
 */

import { logger } from '../utils/logger';

export type Role = 'admin' | 'developer' | 'reviewer' | 'viewer';

export interface Permission {
  resource: string;
  action: string; // 'read', 'write', 'delete', 'execute'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  permissions: Permission[];
  createdAt: string;
}

export class RBACManager {
  private rolePermissions: Map<Role, Permission[]> = new Map();
  private users: Map<string, User> = new Map();

  constructor() {
    this.initializeRoles();
  }

  /**
   * Initialize role-permission mappings
   */
  private initializeRoles(): void {
    // Admin: Full access
    this.rolePermissions.set('admin', [
      { resource: '*', action: 'read' },
      { resource: '*', action: 'write' },
      { resource: '*', action: 'delete' },
      { resource: '*', action: 'execute' },
    ]);

    // Developer: Can read, write, execute
    this.rolePermissions.set('developer', [
      { resource: 'code', action: 'read' },
      { resource: 'code', action: 'write' },
      { resource: 'memory', action: 'read' },
      { resource: 'memory', action: 'write' },
      { resource: 'tools', action: 'execute' },
      { resource: 'traces', action: 'read' },
    ]);

    // Reviewer: Can read and review
    this.rolePermissions.set('reviewer', [
      { resource: 'code', action: 'read' },
      { resource: 'traces', action: 'read' },
      { resource: 'reviews', action: 'write' },
      { resource: 'memory', action: 'read' },
    ]);

    // Viewer: Read-only access
    this.rolePermissions.set('viewer', [
      { resource: 'code', action: 'read' },
      { resource: 'traces', action: 'read' },
      { resource: 'memory', action: 'read' },
      { resource: 'dashboard', action: 'read' },
    ]);

    logger.info('RBACManager: Roles initialized');
  }

  /**
   * Create a user
   */
  createUser(id: string, name: string, email: string, role: Role): User {
    const user: User = {
      id,
      name,
      email,
      role,
      permissions: this.rolePermissions.get(role) || [],
      createdAt: new Date().toISOString(),
    };

    this.users.set(id, user);
    logger.info('RBACManager: User created', { id, role });

    return user;
  }

  /**
   * Check if user has permission
   */
  hasPermission(userId: string, resource: string, action: string): boolean {
    const user = this.users.get(userId);

    if (!user) {
      logger.warn('RBACManager: User not found', { userId });
      return false;
    }

    const hasPermission = user.permissions.some(
      (p) => (p.resource === '*' || p.resource === resource) && (p.action === '*' || p.action === action)
    );

    if (!hasPermission) {
      logger.warn('RBACManager: Permission denied', { userId, resource, action });
    }

    return hasPermission;
  }

  /**
   * Get user permissions
   */
  getUserPermissions(userId: string): Permission[] {
    const user = this.users.get(userId);
    return user?.permissions || [];
  }

  /**
   * Update user role
   */
  updateUserRole(userId: string, newRole: Role): boolean {
    const user = this.users.get(userId);

    if (!user) {
      logger.warn('RBACManager: User not found', { userId });
      return false;
    }

    user.role = newRole;
    user.permissions = this.rolePermissions.get(newRole) || [];

    logger.info('RBACManager: User role updated', { userId, newRole });

    return true;
  }

  /**
   * Get user by ID
   */
  getUser(userId: string): User | undefined {
    return this.users.get(userId);
  }

  /**
   * List all users
   */
  listUsers(): User[] {
    return Array.from(this.users.values());
  }

  /**
   * Delete user
   */
  deleteUser(userId: string): boolean {
    const deleted = this.users.delete(userId);

    if (deleted) {
      logger.info('RBACManager: User deleted', { userId });
    }

    return deleted;
  }

  /**
   * Get role permissions
   */
  getRolePermissions(role: Role): Permission[] {
    return this.rolePermissions.get(role) || [];
  }
}

export const rbacManager = new RBACManager();

