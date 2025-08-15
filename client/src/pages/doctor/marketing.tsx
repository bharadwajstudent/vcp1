import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Upload, Image, FileText, Eye, Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { insertMarketingAssetSchema } from "@shared/schema";
import type { MarketingAsset } from "@shared/schema";
import { z } from "zod";

const marketingFormSchema = insertMarketingAssetSchema.omit({ doctorId: true });

type MarketingFormData = z.infer<typeof marketingFormSchema>;

export default function DoctorMarketing() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedAssetType, setSelectedAssetType] = useState<string>("");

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

  const { data: assets = [], isLoading: assetsLoading } = useQuery<MarketingAsset[]>({
    queryKey: ["/api/marketing", { doctorId: user?.id }],
    enabled: !!user && user.role === 'doctor',
    retry: false,
  });

  const form = useForm<MarketingFormData>({
    resolver: zodResolver(marketingFormSchema),
    defaultValues: {
      type: "blurb",
      url: "",
      text: "",
    },
  });

  const createAssetMutation = useMutation({
    mutationFn: async (data: MarketingFormData) => {
      try {
        await apiRequest("POST", "/api/marketing", data);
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
      queryClient.invalidateQueries({ queryKey: ["/api/marketing"] });
      toast({
        title: "Success",
        description: "Marketing asset submitted for review",
      });
      form.reset();
      setSelectedAssetType("");
    },
    onError: (error) => {
      if (!isUnauthorizedError(error as Error)) {
        toast({
          title: "Error",
          description: "Failed to create marketing asset",
          variant: "destructive",
        });
      }
    },
  });

  const onSubmit = (data: MarketingFormData) => {
    createAssetMutation.mutate(data);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return 'bg-green-100 text-green-800';
      case 'REJECTED':
        return 'bg-red-100 text-red-800';
      case 'PENDING':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getAssetTypeIcon = (type: string) => {
    switch (type) {
      case 'logo':
        return <Image className="w-5 h-5" />;
      case 'banner':
        return <Image className="w-5 h-5" />;
      case 'blurb':
        return <FileText className="w-5 h-5" />;
      default:
        return <FileText className="w-5 h-5" />;
    }
  };

  const assetsByType = {
    logo: assets.filter(asset => asset.type === 'logo'),
    banner: assets.filter(asset => asset.type === 'banner'),
    blurb: assets.filter(asset => asset.type === 'blurb'),
  };

  if (isLoading || assetsLoading) {
    return (
      <div className="p-4 lg:p-8">
        <div className="animate-pulse space-y-6">
          <div className="bg-gray-200 h-8 w-48 rounded"></div>
          <div className="bg-gray-200 h-32 rounded-2xl"></div>
          <div className="bg-gray-200 h-48 rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 lg:p-8" data-testid="doctor-marketing">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2" data-testid="page-title">
          Marketing Materials
        </h1>
        <p className="text-gray-600" data-testid="page-subtitle">
          Upload and manage your practice's marketing materials to be featured in the Vitacure app
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Form */}
        <div>
          <Card className="rounded-2xl shadow-sm border border-gray-100">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Plus className="w-5 h-5" />
                <span>Upload New Asset</span>
              </CardTitle>
              <p className="text-sm text-gray-600">
                Add logos, banners, or descriptive content for your practice
              </p>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <FormField
                    control={form.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Asset Type</FormLabel>
                        <FormControl>
                          <div className="grid grid-cols-3 gap-3">
                            {[
                              { value: "logo", label: "Logo", icon: Image },
                              { value: "banner", label: "Banner", icon: Image },
                              { value: "blurb", label: "Description", icon: FileText },
                            ].map((type) => {
                              const Icon = type.icon;
                              return (
                                <button
                                  key={type.value}
                                  type="button"
                                  onClick={() => {
                                    field.onChange(type.value);
                                    setSelectedAssetType(type.value);
                                  }}
                                  className={`p-3 rounded-xl border-2 transition-colors duration-150 ${
                                    field.value === type.value
                                      ? 'border-primary bg-primary-50 text-primary-700'
                                      : 'border-gray-200 hover:border-gray-300'
                                  }`}
                                  data-testid={`button-asset-type-${type.value}`}
                                >
                                  <Icon className="w-6 h-6 mx-auto mb-2" />
                                  <p className="text-sm font-medium">{type.label}</p>
                                </button>
                              );
                            })}
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {(selectedAssetType === "logo" || selectedAssetType === "banner") && (
                    <FormField
                      control={form.control}
                      name="url"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Image URL</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="https://example.com/image.png"
                              {...field}
                              data-testid="input-image-url"
                            />
                          </FormControl>
                          <p className="text-xs text-gray-500">
                            Upload your image to a hosting service and paste the URL here
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  {selectedAssetType === "blurb" && (
                    <FormField
                      control={form.control}
                      name="text"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description Text</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Describe your practice, specializations, and what makes you unique..."
                              rows={6}
                              {...field}
                              data-testid="textarea-description"
                            />
                          </FormControl>
                          <p className="text-xs text-gray-500">
                            This will be displayed to potential patients in the Vitacure app
                          </p>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <Button
                    type="submit"
                    disabled={createAssetMutation.isPending || !selectedAssetType}
                    className="w-full bg-primary hover:bg-primary-600 text-white rounded-xl"
                    data-testid="button-submit-asset"
                  >
                    {createAssetMutation.isPending ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent mr-2"></div>
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4 mr-2" />
                        Submit for Review
                      </>
                    )}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* Existing Assets */}
        <div>
          <Card className="rounded-2xl shadow-sm border border-gray-100">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Eye className="w-5 h-5" />
                <span>Your Marketing Assets</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Logos */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                  <Image className="w-4 h-4 mr-2" />
                  Logos ({assetsByType.logo.length})
                </h3>
                <div className="space-y-2">
                  {assetsByType.logo.length === 0 ? (
                    <p className="text-sm text-gray-500" data-testid="no-logos">
                      No logos uploaded yet
                    </p>
                  ) : (
                    assetsByType.logo.map((asset) => (
                      <div
                        key={asset.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        data-testid={`asset-logo-${asset.id}`}
                      >
                        <div className="flex items-center space-x-3">
                          {asset.url && (
                            <img 
                              src={asset.url} 
                              alt="Logo" 
                              className="w-8 h-8 object-contain rounded"
                            />
                          )}
                          <span className="text-sm text-gray-600">Logo</span>
                        </div>
                        <Badge className={getStatusColor(asset.status)} data-testid={`asset-status-${asset.id}`}>
                          {asset.status}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Banners */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                  <Image className="w-4 h-4 mr-2" />
                  Banners ({assetsByType.banner.length})
                </h3>
                <div className="space-y-2">
                  {assetsByType.banner.length === 0 ? (
                    <p className="text-sm text-gray-500" data-testid="no-banners">
                      No banners uploaded yet
                    </p>
                  ) : (
                    assetsByType.banner.map((asset) => (
                      <div
                        key={asset.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        data-testid={`asset-banner-${asset.id}`}
                      >
                        <div className="flex items-center space-x-3">
                          {asset.url && (
                            <img 
                              src={asset.url} 
                              alt="Banner" 
                              className="w-12 h-6 object-cover rounded"
                            />
                          )}
                          <span className="text-sm text-gray-600">Banner</span>
                        </div>
                        <Badge className={getStatusColor(asset.status)} data-testid={`asset-status-${asset.id}`}>
                          {asset.status}
                        </Badge>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Descriptions */}
              <div>
                <h3 className="font-medium text-gray-900 mb-3 flex items-center">
                  <FileText className="w-4 h-4 mr-2" />
                  Descriptions ({assetsByType.blurb.length})
                </h3>
                <div className="space-y-2">
                  {assetsByType.blurb.length === 0 ? (
                    <p className="text-sm text-gray-500" data-testid="no-descriptions">
                      No descriptions uploaded yet
                    </p>
                  ) : (
                    assetsByType.blurb.map((asset) => (
                      <div
                        key={asset.id}
                        className="p-3 bg-gray-50 rounded-lg"
                        data-testid={`asset-description-${asset.id}`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <span className="text-sm font-medium text-gray-900">Practice Description</span>
                          <Badge className={getStatusColor(asset.status)} data-testid={`asset-status-${asset.id}`}>
                            {asset.status}
                          </Badge>
                        </div>
                        {asset.text && (
                          <p className="text-sm text-gray-600 line-clamp-2">
                            {asset.text}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>

              {assets.length === 0 && (
                <div className="text-center py-8">
                  <Upload className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500" data-testid="no-assets">
                    No marketing assets uploaded yet
                  </p>
                  <p className="text-gray-400 text-sm">
                    Upload your first asset to get started
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Preview Card */}
      <Card className="mt-8 rounded-2xl shadow-sm border border-gray-100">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Eye className="w-5 h-5" />
            <span>Preview</span>
          </CardTitle>
          <p className="text-sm text-gray-600">
            This is how your practice will appear to patients in the Vitacure app
          </p>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 rounded-xl p-6 max-w-md">
            <div className="flex items-start space-x-4">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <span className="text-primary-600 font-bold text-lg">
                  {user?.firstName?.[0] || 'D'}
                </span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900" data-testid="preview-name">
                  {user?.firstName && user?.lastName ? `Dr. ${user.firstName} ${user.lastName}` : 'Dr. Sample Name'}
                </h3>
                <p className="text-sm text-gray-600" data-testid="preview-specialty">
                  Orthopedic Surgery
                </p>
                <p className="text-xs text-gray-500 mt-1" data-testid="preview-hospital">
                  City General Hospital
                </p>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <p className="text-sm text-gray-700" data-testid="preview-description">
                {assetsByType.blurb.find(asset => asset.status === 'APPROVED')?.text || 
                 "Your practice description will appear here once approved by the Vitacure team."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
