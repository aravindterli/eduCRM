import { checkPermission } from './middleware/auth';

console.log('Testing permission middleware...');

const mockRes = {
  status(code: number) {
    return {
      json(data: any) {
        console.log(`Response Code: ${code}, Body:`, data);
        return mockRes;
      }
    };
  }
} as any;

const next = () => {
  console.log('Passed permission check successfully!');
};

// Test Case 1: Admin bypasses checks
const reqAdmin = {
  user: {
    role: {
      type: 'ADMIN',
      permissions: null
    }
  },
  method: 'DELETE'
} as any;

console.log('\n--- Test 1: Admin Delete Lead ---');
checkPermission('leads')(reqAdmin, mockRes, next);

// Test Case 2: Standard user with no permissions defined (fallback mode)
const reqStandardNoPerms = {
  user: {
    role: {
      type: 'STANDARDUSER',
      permissions: null
    }
  },
  method: 'POST'
} as any;

console.log('\n--- Test 2: Standard User No Perms (Fallback) ---');
checkPermission('leads')(reqStandardNoPerms, mockRes, next);

// Test Case 3: Standard user with permissions defined, delete not allowed
const reqStandardBlocked = {
  user: {
    role: {
      type: 'STANDARDUSER',
      permissions: {
        leads: { read: true, write: true, edit: true, delete: false }
      }
    }
  },
  method: 'DELETE'
} as any;

console.log('\n--- Test 3: Standard User Delete Blocked ---');
checkPermission('leads')(reqStandardBlocked, mockRes, next);

// Test Case 4: Standard user with permissions defined, read allowed
const reqStandardAllowed = {
  user: {
    role: {
      type: 'STANDARDUSER',
      permissions: {
        leads: { read: true, write: true, edit: true, delete: false }
      }
    }
  },
  method: 'GET'
} as any;

console.log('\n--- Test 4: Standard User Read Allowed ---');
checkPermission('leads')(reqStandardAllowed, mockRes, next);

// Test Case 5: Standard user with permissions defined, non-existent module
console.log('\n--- Test 5: Standard User Non-existent Module ---');
checkPermission('marketing')(reqStandardAllowed, mockRes, next);
