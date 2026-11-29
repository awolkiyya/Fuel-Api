export interface AuthorizationContext {
    stationId?: string;
    resourceId?: string;
    [key: string]: unknown;
  }
  
  export interface AuthorizationOptions {
    /**
     * Additional context for resource-level authorization.
     */
    context?: AuthorizationContext;
  
    /**
     * Whether to bypass permission checks.
     * Keep false for normal application requests.
     */
    skipPermissionCheck?: boolean;
  }
  
  export interface AuthorizationResult {
    allowed: boolean;
    permission: string;
    reason?: string;
  }
  
  export interface PermissionDefinition {
    key: string;
    name: string;
    description?: string;
    module: string;
    action: string;
  }
  
  export interface RoleDefinition {
    name: string;
    displayName: string;
    description?: string;
  }
  
  export interface AssignRoleInput {
    userId: string;
    roleId: string;
  }
  
  export interface AssignPermissionInput {
    roleId: string;
    permissionId: string;
  }