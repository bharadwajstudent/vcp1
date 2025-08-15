import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Save, Upload, Building, Globe, MapPin } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { insertDoctorProfileSchema } from "@shared/schema";
import type { DoctorProfile } from "@shared/schema";
import { z } from "zod";

const profileFormSchema = insertDoctorProfileSchema.omit({ userId: true });

type ProfileFormData = z.infer<typeof profileFormSchema>;

const specializations = [
  "Cardiology",
  "Dermatology", 
  "Emergency Medicine",
  "Family Medicine",
  "Internal Medicine",
  "Neurology",
  "Oncology",
  "Orthopedic Surgery",
  "Pediatrics",
  "Psychiatry",
  "Radiology",
  "Surgery",
];

export default function DoctorProfile() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: profile, isLoading: profileLoading } = useQuery<DoctorProfile>({
    queryKey: ["/api/doctor/profile"],
    enabled: !!user && user.role === 'doctor',
    retry: false,
  });

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      hospitalName: "",
      specialization: "",
      address: "",
      website: "",
      logoUrl: "",
      banners: [],
    },
  });

  // Update form when profile data loads
  useEffect(() => {
    if (profile) {
      form.reset({
        hospitalName: profile.hospitalName || "",
        specialization: profile.specialization || "",
        address: profile.address || "",
        website: profile.website || "",
        logoUrl: profile.logoUrl || "",
        banners: profile.banners || [],
      });
    }
  }, [profile, form]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      try {
        await apiRequest("POST", "/api/doctor/profile", data);
      } catch (error) {
        if (isUnauthorizedError(error as Error)) {
          toast({
            title: "Unauthorized",
            description: "You are logged out. Logging in again...",
            variant: "destructive",
          });
          setTimeout(() => {
            window.location.href = "/api/login";
          }, 500);
          return;
        }
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/doctor/profile"] });
      toast({
        title: "Success",
        description: "Profile updated successfully",
      });
    },
    onError: (error) => {
      if (!isUnauthorizedError(error as Error)) {
        toast({
          title: "Error",
          description: "Failed to update profile",
          variant: "destructive",
        });
      }
    },
  });

  const onSubmit = (data: ProfileFormData) => {
    updateProfileMutation.mutate(data);
  };

  const getUserInitials = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`;
    }
    if (user?.email) {
      return user.email[0].toUpperCase();
    }
    return "D";
  };

  const getUserDisplayName = () => {
    if (user?.firstName && user?.lastName) {
      return `Dr. ${user.firstName} ${user.lastName}`;
    }
    if (user?.firstName) return `Dr. ${user.firstName}`;
    if (user?.email) return `Dr. ${user.email.split('@')[0]}`;
    return "Doctor";
  };

  if (isLoading || profileLoading) {
    return (
      <div className="p-4 lg:p-8">
        <div className="animate-pulse space-y-6">
          <div className="bg-gray-200 h-8 w-48 rounded"></div>
          <div className="bg-gray-200 h-32 rounded-2xl"></div>
          <div className="bg-gray-200 h-48 rounded-2xl"></div>
          <div className="bg-gray-200 h-32 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8" data-testid="doctor-profile">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="page-title">
          My Profile
        </h1>
        <p className="text-gray-600" data-testid="page-subtitle">
          Manage your professional information and practice details
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Profile Info Card */}
        <div className="lg:col-span-1">
          <Card className="rounded-2xl shadow-sm border border-gray-100">
            <CardHeader className="text-center pb-2">
              <div className="flex justify-center mb-4">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={user?.profileImageUrl || ''} />
                  <AvatarFallback className="bg-primary text-white text-2xl font-medium">
                    {getUserInitials()}
                  </AvatarFallback>
                </Avatar>
              </div>
              <CardTitle className="text-xl" data-testid="user-name">
                {getUserDisplayName()}
              </CardTitle>
              <p className="text-gray-600" data-testid="user-email">
                {user?.email}
              </p>
            </CardHeader>
            <CardContent>
              <Button 
                variant="outline" 
                className="w-full rounded-xl mb-6"
                data-testid="button-upload-photo"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Photo
              </Button>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Member Since</p>
                  <p className="text-gray-900" data-testid="member-since">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Hospital/Practice</p>
                  <p className="text-gray-900" data-testid="hospital-name">
                    {profile?.hospitalName || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Specialization</p>
                  <p className="text-gray-900" data-testid="specialization">
                    {profile?.specialization || 'Not specified'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Referrals</p>
                  <p className="text-gray-900 font-medium" data-testid="total-referrals">
                    156 created
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Profile Form */}
        <div className="lg:col-span-2">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Professional Information */}
              <Card className="rounded-2xl shadow-sm border border-gray-100">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <User className="w-5 h-5" />
                    <span>Professional Information</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="hospitalName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center space-x-2">
                          <Building className="w-4 h-4" />
                          <span>Hospital/Practice Name</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="City General Hospital"
                            {...field}
                            data-testid="input-hospital-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="specialization"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Medical Specialization</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Orthopedic Surgery, Cardiology, Family Medicine"
                            {...field}
                            data-testid="input-specialization"
                          />
                        </FormControl>
                        <p className="text-xs text-gray-500">
                          Common specializations: {specializations.slice(0, 3).join(", ")}, etc.
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center space-x-2">
                          <MapPin className="w-4 h-4" />
                          <span>Practice Address</span>
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="123 Medical Center Drive, City, State, ZIP"
                            rows={3}
                            {...field}
                            data-testid="textarea-address"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="website"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="flex items-center space-x-2">
                          <Globe className="w-4 h-4" />
                          <span>Website</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="https://yourpractice.com"
                            {...field}
                            data-testid="input-website"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Branding & Marketing */}
              <Card className="rounded-2xl shadow-sm border border-gray-100">
                <CardHeader>
                  <CardTitle>Branding & Marketing</CardTitle>
                  <p className="text-sm text-gray-600">
                    These assets will be reviewed by Vitacure before being displayed
                  </p>
                </CardHeader>
                <CardContent className="space-y-6">
                  <FormField
                    control={form.control}
                    name="logoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Practice Logo URL</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="https://example.com/logo.png"
                            {...field}
                            data-testid="input-logo-url"
                          />
                        </FormControl>
                        <p className="text-xs text-gray-500">
                          Upload your logo to a hosting service and paste the URL here
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div>
                    <Label>Banner Images</Label>
                    <p className="text-sm text-gray-500 mb-3">
                      Add promotional banners for your practice (one URL per line)
                    </p>
                    <FormField
                      control={form.control}
                      name="banners"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Textarea
                              placeholder="https://example.com/banner1.jpg&#10;https://example.com/banner2.jpg"
                              rows={4}
                              value={field.value?.join('\n') || ''}
                              onChange={(e) => {
                                const banners = e.target.value
                                  .split('\n')
                                  .filter(url => url.trim() !== '');
                                field.onChange(banners);
                              }}
                              data-testid="textarea-banners"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Save Button */}
              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="bg-primary hover:bg-primary-600 text-white rounded-xl px-8"
                  data-testid="button-save-profile"
                >
                  {updateProfileMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Changes
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
