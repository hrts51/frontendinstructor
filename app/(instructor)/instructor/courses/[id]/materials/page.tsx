'use client';

import { useDataRefresh } from '@/hooks/useDataRefresh';

import { PageLoading } from '@/components/ui/LoadingSpinner';
import { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, BookOpen } from 'lucide-react';
import Card, { CardContent } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import CourseMaterialsManager from '@/components/course/CourseMaterialsManager';
import { courseService } from '@/services/courseService';
import type { Course } from '@/types';

export default function InstructorCourseMaterialsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const courseId = Number(id);
  const router = useRouter();

  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchCourse = async (background = false) => {
    try {
      if (!background) setLoading(true);
      const res = await courseService.getCourseById(courseId);
      setCourse(res.course || null);
    } catch (error) {
      if (background) throw error;
      console.error('Failed to fetch course:', error);
      setCourse(null);
    } finally {
      if (!background) setLoading(false);
    }
  };

  useDataRefresh('courses', () => fetchCourse(true));

  useEffect(() => {

    fetchCourse();
  }, [courseId]);

  if (loading) {
    return <PageLoading />;
  }

  if (!course) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <Card>
          <CardContent>
            <div className="text-center py-8">
              <BookOpen className="size-12 text-dark-200 mx-auto mb-3" />
              <p className="text-sm text-text-muted">Course not found.</p>
              <div className="mt-4">
                <Button variant="outline" onClick={() => router.push('/instructor/courses')}>
                  Back to Courses
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      {/* Materials Manager */}
      <CourseMaterialsManager
        courseId={courseId}
        courseName={course.title}
      />
    </div>
  );
}
