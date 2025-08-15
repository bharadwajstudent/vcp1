import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Save, Upload } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { insertCaretakerProfileSchema } from "@shared/schema";
import type { CaretakerProfile } from "@shared/schema";
import { z } from "zod";

const profileFormSchema = insertCaretakerProfileSchema.omit({ userId: true }).extend({
  experienceYears: z.coerce.number().min(0).optional(),
});

type ProfileFormData = z.infer<typeof profileFormSchema>;

const serviceOptions = [
  { id: "companion-care", label: "Companion Care" },
  { id: "physical-therapy", label: "Physical Therapy Support" },
  { id: "medication-management", label: "Medication Management" },
  { id: "post-surgical-care", label: "Post-Surgical Care" },
  { id: "elderly-care", label: "Elderly Care" },
  { id: "rehabilitation", label: "Rehabilitation Support" },
  { id: "home-health", label: "Home Health Care" },
  { id: "respite-care", label: "Respite Care" },
];

export default function CaretakerProfile() {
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

  const { data: profile, isLoading: profileLoading } = useQuery<CaretakerProfile>({
    queryKey: ["/api/caretaker/profile"],
    enabled: !!user && user.role === 'caretaker',
    retry: false,
  });

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      services: [],
      experienceYears: 0,
      address: "",
      docsUrl: "",
      availability: false,
    },
  });

  // Update form when profile data loads
  useEffect(() => {
    if (profile) {
      form.reset({
        services: profile.services || [],
        experienceYears: profile.experienceYears || 0,
        address: profile.address || "",
        docsUrl: profile.docsUrl || "",
        availability: profile.availability || false,
      });
    }
  }, [profile, form]);

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      try {
        await apiRequest("POST", "/api/caretaker/profile", data);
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
      queryClient.invalidateQueries({ queryKey: ["/api/caretaker/profile"] });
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
    return "U";
  };

  const getUserDisplayName = () => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    if (user?.firstName) return user.firstName;
    if (user?.email) return user.email.split('@')[0];
    return "User";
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
    <div className="p-4 lg:p-8" data-testid="caretaker-profile">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="page-title">
          My Profile
        </h1>
        <p className="text-gray-600" data-testid="page-subtitle">
          Manage your professional information and service offerings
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
                className="w-full rounded-xl"
                data-testid="button-upload-photo"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Photo
              </Button>
              
              <div className="mt-6 space-y-4">
                <div>
                  <p className="text-sm font-medium text-gray-600">Member Since</p>
                  <p className="text-gray-900" data-testid="member-since">
                    {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Availability Status</p>
                  <p className={`font-medium ${profile?.availability ? 'text-green-600' : 'text-gray-600'}`} data-testid="availability-status">
                    {profile?.availability ? 'Available' : 'Unavailable'}
                  </p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Services</p>
                  <p className="text-gray-900 font-medium" data-testid="total-services">
                    47 completed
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
              {/* Basic Information */}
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
                    name="experienceYears"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Years of Experience</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            placeholder="0"
                            {...field}
                            value={field.value || ""}
                            data-testid="input-experience"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Service Area / Address</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter your service area or address"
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
                    name="docsUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Certification Documents URL</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="https://example.com/documents"
                            {...field}
                            data-testid="input-docs-url"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Services Offered */}
              <Card className="rounded-2xl shadow-sm border border-gray-100">
                <CardHeader>
                  <CardTitle>Services Offered</CardTitle>
                  <p className="text-sm text-gray-600">
                    Select the types of care services you provide
                  </p>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="services"
                    render={() => (
                      <FormItem>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {serviceOptions.map((service) => (
                            <FormField
                              key={service.id}
                              control={form.control}
                              name="services"
                              render={({ field }) => {
                                return (
                                  <FormItem
                                    key={service.id}
                                    className="flex flex-row items-start space-x-3 space-y-0"
                                  >
                                    <FormControl>
                                      <Checkbox
                                        checked={field.value?.includes(service.id)}
                                        onCheckedChange={(checked) => {
                                          const updatedServices = checked
                                            ? [...(field.value || []), service.id]
                                            : (field.value || []).filter(
                                                (value) => value !== service.id
                                              );
                                          field.onChange(updatedServices);
                                        }}
                                        data-testid={`checkbox-service-${service.id}`}
                                      />
                                    </FormControl>
                                    <FormLabel className="font-normal text-sm">
                                      {service.label}
                                    </FormLabel>
                                  </FormItem>
                                );
                              }}
                            />
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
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
