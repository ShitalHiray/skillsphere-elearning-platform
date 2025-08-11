import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('skillSphereToken');
    const userData = localStorage.getItem('skillSphereUser');
    
    console.log('AuthContext: Initializing with stored data:', { token: !!token, userData: !!userData });
    
    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        console.log('AuthContext: Loaded user from storage:', parsedUser);
        setUser(parsedUser);
      } catch (error) {
        console.error('AuthContext: Error parsing stored user data:', error);
        localStorage.removeItem('skillSphereToken');
        localStorage.removeItem('skillSphereUser');
      }
    } else {
      console.log('AuthContext: No stored authentication data found');
    }
    setLoading(false);
  }, []);

  const login = async (credentials) => {
    console.log('AuthContext: Login attempt with:', credentials.email);
    
    try {
      console.log('AuthContext: Making request to:', '/api/auth/login');
      
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      console.log('AuthContext: Response status:', response.status);
      console.log('AuthContext: Response headers:', response.headers);

      const data = await response.json();
      console.log('AuthContext: Raw response data:', data);
      console.log('AuthContext: Response data type:', typeof data);
      console.log('AuthContext: Response data keys:', Object.keys(data || {}));
      
      // Debug the User object specifically
      console.log('AuthContext: User property exists:', 'user' in data);
      console.log('AuthContext: User property value:', data.user);
      console.log('AuthContext: User property type:', typeof data.user);
      if (data.user) {
        console.log('AuthContext: User object keys:', Object.keys(data.user));
        console.log('AuthContext: User ID (camelCase):', data.user.id);
        console.log('AuthContext: User ID (PascalCase):', data.user.Id);
        console.log('AuthContext: User Email (camelCase):', data.user.email);
        console.log('AuthContext: User Email (PascalCase):', data.user.Email);
        console.log('AuthContext: User Role (camelCase):', data.user.role);
        console.log('AuthContext: User Role (PascalCase):', data.user.Role);
      }

      if (response.ok) {
        // Check if user data exists and has required properties
        // Handle both PascalCase and camelCase property names
        const user = data.user || data.User;
        const userId = user?.id || user?.Id;
        const userEmail = user?.email || user?.Email;
        
        if (!user || !userId || !userEmail) {
          console.error('AuthContext: Invalid user data in response');
          console.error('AuthContext: User object:', user);
          console.error('AuthContext: User ID:', userId);
          console.error('AuthContext: User Email:', userEmail);
          return { success: false, error: 'Invalid response from server - invalid user data' };
        }

        // Enhanced role mapping with better handling
        const roleMapping = {
          'Student': 'Student',
          'Learner': 'Student',
          'student': 'Student',
          'learner': 'Student',
          'Instructor': 'Instructor',
          'instructor': 'Instructor',
          'Admin': 'Admin',
          'admin': 'Admin'
        };

        const backendRole = (user.role || user.Role || '').trim();
        const frontendRole = roleMapping[backendRole] || 'Student';
        
        console.log('AuthContext: Role mapping:', {
          backendRole,
          frontendRole,
          originalUser: user
        });
        
        const userData = {
          id: userId,
          firstName: user.firstName || user.FirstName,
          lastName: user.lastName || user.LastName,
          email: userEmail,
          role: frontendRole,
          isActive: user.isActive || user.IsActive,
          createdAt: user.createdAt || user.CreatedAt,
          updatedAt: user.updatedAt || user.UpdatedAt
        };
        
        console.log('AuthContext: Normalized user data:', userData);
        
        localStorage.setItem('skillSphereToken', data.token || data.Token);
        localStorage.setItem('skillSphereUser', JSON.stringify(userData));
        
        setUser(userData);
        
        return { success: true, user: userData };
      } else {
        console.log('AuthContext: Login failed:', data.message);
        return { success: false, error: data.message || 'Login failed' };
      }
    } catch (error) {
      console.error('AuthContext: Login error:', error);
      return { success: false, error: 'Network error' };
    }
  };

  const register = async (userData) => {
    console.log('AuthContext: Register attempt with:', userData.email, 'Role:', userData.role);
    
    try {
      // Convert frontend role to backend enum
      const roleMapping = {
        'Student': 'Student',
        'Instructor': 'Instructor',
        'Admin': 'Admin'
      };

      const backendRole = roleMapping[userData.role] || 'Student';
      
      const backendUserData = {
        ...userData,
        role: backendRole
      };
      
      console.log('AuthContext: Backend user data:', backendUserData);
      
      const response = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(backendUserData),
      });

      const data = await response.json();
      console.log('AuthContext: Register response:', data);

      if (response.ok) {
        // Check if user data exists
        if (!data.user) {
          console.error('AuthContext: No user data in register response');
          return { success: false, error: 'Invalid response from server' };
        }

        // Enhanced role mapping for registration
        const frontendRoleMapping = {
          'Student': 'Student',
          'Learner': 'Student',
          'Instructor': 'Instructor', 
          'Admin': 'Admin'
        };

        const frontendRole = frontendRoleMapping[data.user.role] || data.user.role || 'Student';
        
        console.log('AuthContext: Registration role mapping:', {
          backendRole: data.user.role,
          frontendRole,
          originalUser: data.user
        });
        
        const newUser = {
          ...data.user,
          role: frontendRole
        };
        
        console.log('AuthContext: Normalized new user data:', newUser);
        
        localStorage.setItem('skillSphereToken', data.token);
        localStorage.setItem('skillSphereUser', JSON.stringify(newUser));
        
        setUser(newUser);
        
        return { success: true, user: newUser };
      } else {
        console.log('AuthContext: Register failed:', data.message);
        return { success: false, error: data.message || 'Registration failed' };
      }
    } catch (error) {
      console.error('AuthContext: Register error:', error);
      return { success: false, error: 'Network error' };
    }
  };

  const logout = () => {
    console.log('AuthContext: Logging out');
    localStorage.removeItem('skillSphereToken');
    localStorage.removeItem('skillSphereUser');
    setUser(null);
  };

  const updateUser = (updatedUserData) => {
    console.log('AuthContext: Updating user data:', updatedUserData);
    
    // Normalize role if provided; keep 'Student' canonical.
    let updatedRole = user.role;
    if (updatedUserData.role) {
      const roleMapping = {
        'Student': 'Student',
        'Learner': 'Student',
        'Instructor': 'Instructor',
        'Admin': 'Admin'
      };
      updatedRole = roleMapping[updatedUserData.role] || updatedUserData.role;
    }
    
    const updatedUser = {
      ...user,
      ...updatedUserData,
      role: updatedRole
    };
    
    console.log('AuthContext: Updated user:', updatedUser);
    localStorage.setItem('skillSphereUser', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  const isAuthenticated = !!user;
      // Check both original backend role and normalized frontend role
    const isStudent = user?.role === 'Student' || user?.role === 'Learner';
  const isInstructor = user?.role === 'Instructor';
  const isAdmin = user?.role === 'Admin';

  console.log('AuthContext: Current state -', {
    isAuthenticated,
    userRole: user?.role,
    isStudent,
    isInstructor,
    isAdmin
  });

  const value = {
    user,
    login,
    register,
    logout,
    updateUser,
    isAuthenticated,
    isStudent,
    isInstructor,
    isAdmin,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}; 