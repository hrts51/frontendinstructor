'use client';

import { useDataRefresh } from '@/hooks/useDataRefresh';

import { SectionLoading } from '@/components/ui/LoadingSpinner';
import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Image, 
  Presentation, 
  Eye, 
  AlertCircle,
  CheckCircle,
  Clock,
  User,
  Folder,
  ChevronDown,
  ChevronRight
} from 'lucide-react';
import Button from '@/components/ui/Button';
import Card, { CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import SecureFileViewer from '@/components/SecureFileViewer';
import { courseMaterialService, CourseMaterial } from '@/services/courseMaterialService';

interface CourseMaterialsManagerProps {
  courseId: number;
  courseName: string;
}

export default function CourseMaterialsManager({ 
  courseId, 
  courseName
}: CourseMaterialsManagerProps) {
  const [materials, setMaterials] = useState<CourseMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewingMaterial, setViewingMaterial] = useState<CourseMaterial | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({});

  // Fetch course materials
  const fetchMaterials = async (background = false) => {
    try {
      if (!background) setLoading(true);
      const data = await courseMaterialService.getCourseMaterials(courseId);
      setMaterials(data.materials || []);
    } catch (err) {
      if (background) throw err;
      setError(err instanceof Error ? err.message : 'Failed to load materials');
    } finally {
      if (!background) setLoading(false);
    }
  };

  useDataRefresh('materials', () => fetchMaterials(true));

  useEffect(() => {
    fetchMaterials();
  }, [courseId]);

  // Toggle folder expansion
  const toggleFolder = (folderPath: string) => {
    setExpandedFolders(prev => ({
      ...prev,
      [folderPath]: !prev[folderPath]
    }));
  };

  // Handle security violations
  const handleSecurityViolation = async (type: 'screenshot' | 'download') => {
    if (!viewingMaterial) return;

    try {
      if (type === 'screenshot') {
        await courseMaterialService.reportScreenshotAttempt(viewingMaterial.id);
      } else {
        await courseMaterialService.reportDownloadAttempt(viewingMaterial.id);
      }
    } catch (err) {
      console.error('Failed to report security violation:', err);
    }
  };

  // Get file type icon
  const getFileIcon = (fileType: string, mimeType: string) => {
    switch (fileType) {
      case 'pdf':
        return <FileText className="h-6 w-6 text-red-600" />;
      case 'ppt':
        return <Presentation className="h-6 w-6 text-orange-600" />;
      case 'image':
        return <Image className="h-6 w-6 text-green-600" />;
      default:
        return <FileText className="h-6 w-6 text-blue-600" />;
    }
  };

  // Format file size
  const formatFileSize = (bytes: number) => {
    return courseMaterialService.formatFileSize(bytes);
  };

  // Format date
  const formatDate = (dateString: string) => {
    return courseMaterialService.formatDate(dateString);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Course Materials</h2>
          <p className="text-gray-600">{courseName}</p>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start space-x-3">
          <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-red-800">Error</h4>
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      )}

      {/* Materials List */}
      <Card>
        <CardHeader>
          <CardTitle>Uploaded Materials</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? <SectionLoading /> : materials.length === 0 ? (
            <div className="text-center py-8">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <p className="text-gray-500">No materials uploaded yet</p>
              <p className="text-sm text-gray-400 mt-2">
                Course materials will appear here once uploaded by the administrator
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {(() => {
                // Helper function to extract numeric value for natural sorting
                const extractNumericValue = (text: string): number => {
                  if (!text) return 0;
                  const match = text.match(/\d+/);
                  return match ? parseInt(match[0], 10) : 0;
                };

                // Group materials by folder
                const groupedMaterials = materials.reduce((acc, material) => {
                  const folder = material.folder_path || 'Root';
                  if (!acc[folder]) {
                    acc[folder] = [];
                  }
                  acc[folder].push(material);
                  return acc;
                }, {} as Record<string, CourseMaterial[]>);

                // Sort folder names numerically
                const sortedFolderPaths = Object.keys(groupedMaterials).sort((a, b) => {
                  // Root always comes first
                  if (a === 'Root') return -1;
                  if (b === 'Root') return 1;
                  
                  // Extract numeric values for natural sorting
                  const numA = extractNumericValue(a);
                  const numB = extractNumericValue(b);
                  
                  if (numA !== numB) {
                    return numA - numB;
                  }
                  
                  // Fall back to string comparison if numeric values are the same
                  return a.localeCompare(b);
                });

                return (
                  <>
                    {sortedFolderPaths.map((folderPath) => {
                      const isExpanded = expandedFolders[folderPath] !== false; // Default to expanded
                      const fileCount = groupedMaterials[folderPath].length;

                      return (
                        <div key={folderPath} className="space-y-3">
                          {/* Folder Header */}
                          {folderPath !== 'Root' && (
                            <button
                              type="button"
                              onClick={() => toggleFolder(folderPath)}
                              className="w-full flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-50 to-blue-100/50 rounded-lg border border-blue-200 hover:border-blue-400 transition-all cursor-pointer"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-5 w-5 text-blue-600 flex-shrink-0" />
                              ) : (
                                <ChevronRight className="h-5 w-5 text-blue-600 flex-shrink-0" />
                              )}
                              <Folder className="h-5 w-5 text-blue-600 flex-shrink-0" />
                              <div className="flex-1 min-w-0 text-left">
                                <h4 className="font-semibold text-blue-900 truncate">{folderPath}</h4>
                                <p className="text-xs text-blue-600 mt-0.5">
                                  {fileCount} file{fileCount !== 1 ? 's' : ''}
                                </p>
                              </div>
                            </button>
                          )}

                          {/* Materials in Folder */}
                          {isExpanded && (
                            <div className="space-y-3">
                              {groupedMaterials[folderPath].map((material) => (
                                <div
                                  key={material.id}
                                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors"
                                >
                                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                                    <div className="flex items-start gap-3 flex-1 min-w-0">
                                      {getFileIcon(material.file_type, material.mime_type)}
                                      <div className="flex-1 min-w-0">
                                        <h4 className="font-medium text-gray-900 truncate">
                                          {material.title}
                                        </h4>
                                        {material.description && (
                                          <p className="text-sm text-gray-600 mt-1 break-words">
                                            {material.description}
                                          </p>
                                        )}
                                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-gray-500">
                                          <span className="truncate max-w-full">{material.file_name}</span>
                                          <span>{formatFileSize(material.file_size)}</span>
                                          <div className="flex items-center space-x-1">
                                            <User className="h-3 w-3" />
                                            <span>{material.uploaded_by_name}</span>
                                          </div>
                                          <span>{formatDate(material.created_at)}</span>
                                        </div>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0 sm:ml-4">
                                      <Button
                                        onClick={() => setViewingMaterial(material)}
                                        size="sm"
                                        variant="outline"
                                        className="flex items-center space-x-1"
                                      >
                                        <Eye className="h-4 w-4" />
                                        <span>View</span>
                                      </Button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </>
                );
              })()}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Secure File Viewer */}
      {viewingMaterial && (
        <SecureFileViewer
          materialId={viewingMaterial.id}
          fileName={viewingMaterial.file_name}
          onClose={() => setViewingMaterial(null)}
          onSecurityViolation={handleSecurityViolation}
        />
      )}
    </div>
  );
}
