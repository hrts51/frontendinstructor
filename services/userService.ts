import api from './api';

export interface UserProfile {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar_url?: string;
  date_of_birth?: string;
  school?: string;
  grade?: string;
  parent_guardian_name?: string;
  qualifications?: string;
  specialization?: string;
  phone?: string;
  location?: string;
  bio?: string;
  created_at?: string;
  updated_at?: string;
}

export interface InstructorStats {
  totalStudents: number;
  coursesTeaching: number;
  averageRating: number;
  totalHours: number;
}

export const userService = {
  getProfile: async (): Promise<UserProfile> => {
    const response = await api.get('/users/profile');
    return response.data.user;
  },

  updateProfile: async (data: Partial<UserProfile>): Promise<UserProfile> => {
    const response = await api.put('/users/profile', data);
    return response.data.user;
  },

  changePassword: async (data: { oldPassword?: string; newPassword?: string; confirmPassword?: string }): Promise<{ message: string }> => {
    const response = await api.post('/users/change-password', data);
    return response.data;
  },

  uploadProfilePhoto: async (file: File): Promise<{ avatar_url: string; user: UserProfile }> => {
    const formData = new FormData();
    formData.append('photo', file);
    const response = await api.post('/users/profile-photo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },

  deleteProfilePhoto: async (): Promise<{ user: UserProfile }> => {
    const response = await api.delete('/users/profile-photo');
    return response.data;
  },

  getInstructorStats: async (): Promise<InstructorStats> => {
    const response = await api.get('/users/instructor/stats');
    return response.data.stats;
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      // Set logout flag FIRST before any clearing
      sessionStorage.setItem('instructor:logout_initiated', 'true');
      
      // Clear all authentication data
      localStorage.removeItem('instructor:token');
      localStorage.removeItem('instructor:user');
      localStorage.removeItem('instructor:sessionToken');
      sessionStorage.removeItem('instructor:auth_session');
      
      // Clear any cached data
      if ('caches' in window) {
        caches.keys().then((names) => {
          names.forEach((name) => {
            caches.delete(name);
          });
        });
      }
      
      // Dispatch custom event for other components
      window.dispatchEvent(new Event('auth:logout'));
      
      // Redirect to Instructor Home Page directly using replace (no history entry)
      // This ensures smooth transition without showing login page
      window.location.replace('/');
    }
  },
};
