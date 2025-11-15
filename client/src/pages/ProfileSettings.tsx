import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem } from "@/components/ui/form";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Save, Camera, Edit2, Eye, EyeOff } from "lucide-react";
import { SWISS_CITIES, getCitiesWithinRadius, getCityDisplayName, getDistrictsForCity } from "@shared/cities";
import { Camera as CapacitorCamera, CameraResultType, CameraSource } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import imageCompression from 'browser-image-compression';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const profileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().optional(),
  location: z.string().min(1, "Location is required"),
  preferredLanguage: z.string().min(1, "Language is required"),
  email: z.string().email("Please enter a valid email address"),
  emailNotifications: z.boolean().default(true),
  smsNotifications: z.boolean().default(false),
  emailFeatureUpdates: z.boolean().default(false),
  emailCommunityNews: z.boolean().default(false),
  emailSellerTips: z.boolean().default(false),
});

const passwordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
  confirmPassword: z.string().min(1, "Please confirm your new password"),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type ProfileFormData = z.infer<typeof profileSchema>;
type PasswordFormData = z.infer<typeof passwordSchema>;

// LocationDropdown component
function LocationDropdown({ value, onValueChange }: { value: string; onValueChange: (value: string) => void }) {
  // Get available locations based on user's selected area from localStorage
  const getAvailableLocations = () => {
    const userSelectedCity = localStorage.getItem('userSelectedCity') || 'thalwil';
    
    // Check if this is a major city with districts
    const districts = getDistrictsForCity(userSelectedCity);
    
    if (districts.length > 0) {
      // For major cities, show districts
      return districts.map(district => getCityDisplayName(district, 'de'));
    } else {
      // For other cities, show nearby cities within 5km radius
      const citiesInRadius = getCitiesWithinRadius(userSelectedCity, 5);
      return citiesInRadius.map(city => getCityDisplayName(city, 'de'));
    }
  };

  const availableLocations = getAvailableLocations();

  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="mt-1">
        <SelectValue placeholder="Select your location" />
      </SelectTrigger>
      <SelectContent>
        {availableLocations.map((location) => (
          <SelectItem key={location} value={location}>
            {location}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export default function ProfileSettings() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t, i18n } = useTranslation();
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = useState<string | null>(null);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showImageSourceDialog, setShowImageSourceDialog] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const isNative = Capacitor.isNativePlatform();

  // Scroll to top when page loads
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  console.log('ProfileSettings rendering, user:', user);

  // Early return if no user data
  if (!user) {
    return (
      <div className="min-h-screen bg-bg-cream flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-primary-teal border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: (user as any)?.firstName || "",
      lastName: (user as any)?.lastName || "",
      phone: (user as any)?.phone || "",
      location: (user as any)?.location || "Thalwil",
      preferredLanguage: (user as any)?.preferredLanguage || "en",
      email: (user as any)?.email || "",
      emailNotifications: (user as any)?.emailNotifications ?? true,
      smsNotifications: (user as any)?.smsNotifications ?? false,
      emailFeatureUpdates: (user as any)?.emailFeatureUpdates || false,
      emailCommunityNews: (user as any)?.emailCommunityNews || false,
      emailSellerTips: (user as any)?.emailSellerTips || false,
    },
  });

  const passwordForm = useForm<PasswordFormData>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  // Compress image before upload
  const compressImage = async (file: File): Promise<File> => {
    // Only compress if larger than 1MB
    if (file.size <= 1024 * 1024) {
      return file;
    }

    try {
      const options = {
        maxSizeMB: 2,
        maxWidthOrHeight: 1920,
        useWebWorker: true,
        fileType: file.type as 'image/jpeg' | 'image/png' | 'image/webp',
      };

      const compressedFile = await imageCompression(file, options);
      return compressedFile;
    } catch (error) {
      console.error('Image compression failed:', error);
      return file; // Return original if compression fails
    }
  };

  // Handle camera button click
  const handleCameraClick = () => {
    if (isNative) {
      // Show action sheet for native apps
      setShowImageSourceDialog(true);
    } else {
      // Trigger file input for web
      fileInputRef.current?.click();
    }
  };

  // Handle native camera capture
  const handleNativeCamera = async () => {
    try {
      const photo = await CapacitorCamera.getPhoto({
        resultType: CameraResultType.Uri,
        source: CameraSource.Camera,
        quality: 90,
      });

      if (photo.webPath) {
        const response = await fetch(photo.webPath);
        const blob = await response.blob();
        const file = new File([blob], `profile-${Date.now()}.jpg`, { type: 'image/jpeg' });
        
        // Compress and process
        const compressedFile = await compressImage(file);
        setProfileImage(compressedFile);
        setProfileImagePreview(photo.webPath);
      }
      
      setShowImageSourceDialog(false);
    } catch (error) {
      console.error('Camera error:', error);
      if (error !== 'User cancelled photos app') {
        toast({
          title: "Camera Error",
          description: "Failed to access camera. Please check permissions.",
          variant: "destructive",
        });
      }
      setShowImageSourceDialog(false);
    }
  };

  // Handle native gallery selection
  const handleNativeGallery = async () => {
    try {
      const photo = await CapacitorCamera.getPhoto({
        resultType: CameraResultType.Uri,
        source: CameraSource.Photos,
        quality: 90,
      });

      if (photo.webPath) {
        const response = await fetch(photo.webPath);
        const blob = await response.blob();
        const file = new File([blob], `profile-${Date.now()}.jpg`, { type: 'image/jpeg' });
        
        // Compress and process
        const compressedFile = await compressImage(file);
        setProfileImage(compressedFile);
        setProfileImagePreview(photo.webPath);
      }
      
      setShowImageSourceDialog(false);
    } catch (error) {
      console.error('Gallery error:', error);
      if (error !== 'User cancelled photos app') {
        toast({
          title: "Gallery Error",
          description: "Failed to access gallery. Please check permissions.",
          variant: "destructive",
        });
      }
      setShowImageSourceDialog(false);
    }
  };

  // Handle web file input
  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) { // 10MB absolute limit before compression
      toast({
        title: "Error",
        description: "Image file is too large. Please select a smaller image.",
        variant: "destructive",
      });
      return;
    }

    try {
      // Compress image
      const compressedFile = await compressImage(file);
      
      setProfileImage(compressedFile);
      const reader = new FileReader();
      reader.onload = (e) => {
        setProfileImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.error('Image processing error:', error);
      toast({
        title: "Error",
        description: "Failed to process image. Please try again.",
        variant: "destructive",
      });
    }
  };

  const uploadProfilePicture = async (file: File) => {
    const formData = new FormData();
    formData.append("profileImage", file);
    
    const response = await fetch("/api/profile/upload-picture", {
      method: "POST",
      body: formData,
    });
    
    if (!response.ok) {
      throw new Error("Failed to upload profile picture");
    }
    
    return response.json();
  };

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      // First upload profile picture if changed
      if (profileImage) {
        await uploadProfilePicture(profileImage);
      }
      
      return await apiRequest("/api/profile", "PUT", data);
    },
    onSuccess: () => {
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });
      // Invalidate auth cache and community posts when location changes
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/community"] });
      queryClient.invalidateQueries({ queryKey: ["/api/items"] });
      // Force immediate refetch to clear cache
      queryClient.refetchQueries({ queryKey: ["/api/auth/user"] });
      setProfileImage(null);
      setProfileImagePreview(null);
      setLocation("/profile");
    },
    onError: (error) => {
      console.error("Profile update error:", error);
      
      // Check if it's an unauthorized error and redirect to login
      if (error?.message?.includes("401") || error?.message?.includes("Unauthorized")) {
        toast({
          title: "Session Expired",
          description: "Please log in again to continue.",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 1000);
        return;
      }
      
      toast({
        title: "Error",
        description: "Failed to update profile. Please try again.",
        variant: "destructive",
      });
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: async (data: PasswordFormData) => {
      return await apiRequest("/api/profile/change-password", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Password Changed",
        description: "Your password has been changed successfully.",
      });
      passwordForm.reset();
      setShowPasswordChange(false);
    },
    onError: (error) => {
      console.error("Password change error:", error);
      toast({
        title: "Error",
        description: "Failed to change password. Please check your current password.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: ProfileFormData) => {
    updateProfileMutation.mutate(data);
  };

  const onPasswordSubmit = (data: PasswordFormData) => {
    changePasswordMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-bg-cream">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 border-b border-light-gray/50">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            className="p-2 rounded-full bg-light-gray/50"
            onClick={() => setLocation("/profile")}
          >
            <ArrowLeft className="w-5 h-5 text-text-dark" />
          </Button>
          <h1 className="text-lg font-semibold text-text-dark">{t('settings.title')}</h1>
          <div className="w-10" />
        </div>
      </header>

      <div className="px-4 py-6">
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Profile Photo Section */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-text-dark mb-4">{t('settings.profile_photo')}</h2>
            <div className="flex items-center space-x-4">
              <div className="relative">
                <div className="w-20 h-20 bg-primary-teal rounded-full flex items-center justify-center overflow-hidden">
                  {profileImagePreview ? (
                    <img
                      src={profileImagePreview}
                      alt="Profile Preview"
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (user as any)?.profileImageUrl ? (
                    <img
                      src={(user as any).profileImageUrl}
                      alt="Profile"
                      className="w-full h-full rounded-full object-cover"
                      onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = "/default-avatar.svg";
                      }}
                    />
                  ) : (
                    <img
                      src="/default-avatar.svg"
                      alt="Profile"
                      className="w-full h-full rounded-full object-cover"
                    />
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleCameraClick}
                  className="absolute -bottom-1 -right-1 w-8 h-8 bg-primary-teal rounded-full flex items-center justify-center text-white hover:bg-primary-teal/90 transition-colors"
                  data-testid="button-profile-photo"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
              <div>
                <p className="text-sm text-text-secondary mb-2">
                  {t('settings.profile_photo_upload')}
                </p>
                <p className="text-xs text-text-secondary">
                  {t('settings.profile_photo_formats')}
                </p>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-text-dark mb-4">{t('settings.personal_information')}</h2>
            <div className="space-y-4">
              <div>
                <Label htmlFor="firstName">{t('settings.first_name')}</Label>
                <Input
                  id="firstName"
                  {...form.register("firstName")}
                  className="mt-1"
                  placeholder="Enter your first name"
                />
                {form.formState.errors.firstName && (
                  <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="lastName">{t('settings.last_name')}</Label>
                <Input
                  id="lastName"
                  {...form.register("lastName")}
                  className="mt-1"
                  placeholder="Enter your last name"
                />
                {form.formState.errors.lastName && (
                  <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.lastName.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="phone">{t('settings.phone_optional')}</Label>
                <Input
                  id="phone"
                  type="tel"
                  {...form.register("phone")}
                  className="mt-1"
                  placeholder="+41 xx xxx xx xx"
                />
                {form.formState.errors.phone && (
                  <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.phone.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="location">{t('settings.location')}</Label>
                <LocationDropdown
                  value={form.watch("location") || ""}
                  onValueChange={(value) => form.setValue("location", value)}
                />
                {form.formState.errors.location && (
                  <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.location.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="preferredLanguage">{t('settings.language')}</Label>
                <Select
                  value={form.watch("preferredLanguage")}
                  onValueChange={(value) => {
                    form.setValue("preferredLanguage", value);
                    i18n.changeLanguage(value);
                  }}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder={t('profile.language')} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">{t('languages.english')}</SelectItem>
                    <SelectItem value="de">{t('languages.german')}</SelectItem>
                  </SelectContent>
                </Select>
                {form.formState.errors.preferredLanguage && (
                  <p className="text-red-500 text-sm mt-1">
                    {form.formState.errors.preferredLanguage.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Email Information */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-text-dark mb-4">{t('settings.email')}</h2>
            <div className="space-y-2">
              <Label htmlFor="email">{t('settings.email_address')}</Label>
              <Input
                id="email"
                type="email"
                {...form.register("email")}
                className="mt-1"
                placeholder="your.email@example.com"
              />
              {form.formState.errors.email && (
                <p className="text-red-500 text-sm mt-1">
                  {form.formState.errors.email.message}
                </p>
              )}
              <p className="text-sm text-text-secondary">
                {t('settings.email_editable_note')}
              </p>
            </div>
          </div>

          {/* Message Notifications */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-text-dark mb-4">Message Notifications</h2>
            <div className="space-y-4">
              <p className="text-sm text-text-secondary mb-4">
                Choose how you want to be notified when you receive new messages.
              </p>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-text-dark">Email Notifications</h3>
                  <p className="text-sm text-text-secondary">Get email alerts for new messages</p>
                </div>
                <Switch
                  checked={form.watch("emailNotifications")}
                  onCheckedChange={(checked) => {
                    form.setValue("emailNotifications", !!checked);
                  }}
                />
              </div>


            </div>
          </div>

          {/* Email Preferences */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-text-dark mb-4">{t('settings.email_preferences')}</h2>
            <div className="space-y-4">
              <p className="text-sm text-text-secondary mb-4">
                {t('settings.email_preferences_description')}
              </p>
              
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="emailFeatureUpdates"
                    checked={form.watch("emailFeatureUpdates")}
                    onCheckedChange={(checked) => {
                      form.setValue("emailFeatureUpdates", !!checked);
                    }}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <Label htmlFor="emailFeatureUpdates" className="text-sm font-medium cursor-pointer">
                      {t('settings.email_feature_updates')}
                    </Label>
                    <p className="text-xs text-text-secondary mt-1">
                      {t('settings.email_feature_updates_description')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="emailCommunityNews"
                    checked={form.watch("emailCommunityNews")}
                    onCheckedChange={(checked) => {
                      form.setValue("emailCommunityNews", !!checked);
                    }}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <Label htmlFor="emailCommunityNews" className="text-sm font-medium cursor-pointer">
                      {t('settings.email_community_news')}
                    </Label>
                    <p className="text-xs text-text-secondary mt-1">
                      {t('settings.email_community_news_description')}
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-3">
                  <Checkbox
                    id="emailSellerTips"
                    checked={form.watch("emailSellerTips")}
                    onCheckedChange={(checked) => {
                      form.setValue("emailSellerTips", !!checked);
                    }}
                    className="mt-1"
                  />
                  <div className="flex-1">
                    <Label htmlFor="emailSellerTips" className="text-sm font-medium cursor-pointer">
                      {t('settings.email_seller_tips')}
                    </Label>
                    <p className="text-xs text-text-secondary mt-1">
                      {t('settings.email_seller_tips_description')}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-blue-50 p-3 rounded-lg mt-4">
                <p className="text-xs text-blue-700">
                  {t('settings.email_preferences_note')}
                </p>
              </div>
            </div>
          </div>

          {/* Password Change Section */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-text-dark">{t('settings.password')}</h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowPasswordChange(!showPasswordChange)}
              >
                <Edit2 className="w-4 h-4 mr-2" />
                {showPasswordChange ? t('settings.cancel') : t('settings.change_password')}
              </Button>
            </div>
            
            {showPasswordChange && (
              <div className="space-y-4">
                <div>
                  <Label htmlFor="currentPassword">{t('settings.current_password')}</Label>
                  <div className="relative">
                    <Input
                      id="currentPassword"
                      type={showCurrentPassword ? "text" : "password"}
                      {...passwordForm.register("currentPassword")}
                      className="mt-1 pr-10"
                      placeholder={t('settings.current_password_placeholder')}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-dark"
                      onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    >
                      {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {passwordForm.formState.errors.currentPassword && (
                    <p className="text-red-500 text-sm mt-1">
                      {passwordForm.formState.errors.currentPassword.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="newPassword">{t('settings.new_password')}</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showNewPassword ? "text" : "password"}
                      {...passwordForm.register("newPassword")}
                      className="mt-1 pr-10"
                      placeholder={t('settings.new_password_placeholder')}
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary hover:text-text-dark"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {passwordForm.formState.errors.newPassword && (
                    <p className="text-red-500 text-sm mt-1">
                      {passwordForm.formState.errors.newPassword.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="confirmPassword">{t('settings.confirm_password')}</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    {...passwordForm.register("confirmPassword")}
                    className="mt-1"
                    placeholder={t('settings.confirm_password_placeholder')}
                  />
                  {passwordForm.formState.errors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1">
                      {passwordForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <Button
                  type="button"
                  onClick={passwordForm.handleSubmit(onPasswordSubmit)}
                  className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white"
                  disabled={changePasswordMutation.isPending}
                >
                  {changePasswordMutation.isPending ? t('settings.changing_password') : t('settings.change_password')}
                </Button>
              </div>
            )}
            
            {!showPasswordChange && (
              <p className="text-sm text-text-secondary">
                {t('settings.password_note')}
              </p>
            )}
          </div>

          {/* Save Button */}
          <Button
            type="submit"
            className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white py-3 rounded-xl flex items-center justify-center space-x-2"
            disabled={updateProfileMutation.isPending}
            data-testid="button-save-profile"
          >
            <Save className="w-5 h-5" />
            <span>{updateProfileMutation.isPending ? t('settings.saving') : t('settings.save_changes')}</span>
          </Button>
        </form>
      </div>

      {/* Mobile Image Source Selection Dialog */}
      <AlertDialog open={showImageSourceDialog} onOpenChange={setShowImageSourceDialog}>
        <AlertDialogContent className="max-w-sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Choose Photo Source</AlertDialogTitle>
            <AlertDialogDescription>
              Select how you'd like to add your profile picture
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex flex-col space-y-3">
            <Button
              onClick={handleNativeCamera}
              className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white justify-start"
              data-testid="button-take-photo"
            >
              <Camera className="w-5 h-5 mr-3" />
              Take Photo
            </Button>
            <Button
              onClick={handleNativeGallery}
              variant="outline"
              className="w-full justify-start"
              data-testid="button-choose-gallery"
            >
              <svg className="w-5 h-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              Choose from Gallery
            </Button>
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-photo">Cancel</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}