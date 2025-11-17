import { apiClient } from './client';

// Integration implementations for backend API
const stub = (name) => async (...args) => {
  console.warn(`${name} not implemented yet - using backend APIs`, args);
  return {};
};

export const Core = {
  // File upload - implemented
  UploadFile: async ({ file }) => {
    const formData = new FormData();
    formData.append('file', file);
    
    // Don't set Content-Type header - let browser set it with boundary
    return apiClient.post('/api/integrations/Core/UploadFile', formData, { 
      auth: true,
    });
  },
  
  // Private file upload - implemented
  UploadPrivateFile: async ({ file }) => {
    const formData = new FormData();
    formData.append('file', file);
    
    // Don't set Content-Type header - let browser set it with boundary
    return apiClient.post('/api/integrations/Core/UploadPrivateFile', formData, { 
      auth: true,
    });
  },
  
  // Create signed URL for private file - implemented
  CreateFileSignedUrl: async ({ file_id, expires_in }) => {
    return apiClient.post('/api/integrations/Core/CreateFileSignedUrl', { 
      file_id, 
      expires_in 
    }, { auth: true });
  },
  
  // Send email - implemented (dev mode)
  SendEmail: async ({ to, subject, body, from_name, html }) => {
    return apiClient.post('/api/integrations/Core/SendEmail', {
      to,
      subject,
      body,
      from_name,
      html,
    }, { auth: true });
  },
  
  // Generate AI image - implemented (returns placeholder)
  GenerateImage: async ({ prompt, size }) => {
    return apiClient.post('/api/integrations/Core/GenerateImage', {
      prompt,
      size,
    }, { auth: true });
  },
  
  // AI/LLM integration - stub (to be implemented)
  InvokeLLM: stub('InvokeLLM'),
  
  // Data extraction from files - stub (to be implemented)
  ExtractDataFromUploadedFile: stub('ExtractDataFromUploadedFile'),
};

export const InvokeLLM = Core.InvokeLLM;
export const SendEmail = Core.SendEmail;
export const UploadFile = Core.UploadFile;
export const GenerateImage = Core.GenerateImage;
export const ExtractDataFromUploadedFile = Core.ExtractDataFromUploadedFile;
export const CreateFileSignedUrl = Core.CreateFileSignedUrl;
export const UploadPrivateFile = Core.UploadPrivateFile;
