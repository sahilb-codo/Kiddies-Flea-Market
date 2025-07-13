import { useState } from "react";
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
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Save } from "lucide-react";

const profileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().optional(),
  location: z.string().min(1, "Location is required"),
  preferredLanguage: z.string().min(1, "Language is required"),
});

type ProfileFormData = z.infer<typeof profileSchema>;

export default function ProfileSettings() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t, i18n } = useTranslation();

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: (user as any)?.firstName || "",
      lastName: (user as any)?.lastName || "",
      phone: (user as any)?.phone || "",
      location: (user as any)?.location || "Thalwil",
      preferredLanguage: (user as any)?.preferredLanguage || "en",
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileFormData) => {
      return await apiRequest("/api/profile", "PUT", data);
    },
    onSuccess: () => {
      toast({
        title: "Profile Updated",
        description: "Your profile has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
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

  const onSubmit = (data: ProfileFormData) => {
    updateProfileMutation.mutate(data);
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
              <div className="w-20 h-20 bg-primary-teal rounded-full flex items-center justify-center">
                {(user as any)?.profileImageUrl ? (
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
              <div>
                <p className="text-sm text-text-secondary mb-2">
                  {t('settings.profile_photo_managed_by_replit')}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => window.open("https://replit.com/account", "_blank")}
                >
                  {t('settings.update_on_replit')}
                </Button>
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
                <Input
                  id="location"
                  {...form.register("location")}
                  className="mt-1"
                  placeholder="Enter your location"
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
              <Label>{t('settings.email_address')}</Label>
              <Input
                value={(user as any)?.email || ""}
                disabled
                className="bg-light-gray/30"
              />
              <p className="text-sm text-text-secondary">
                {t('settings.email_managed_by_replit')}
              </p>
            </div>
          </div>

          {/* Security & Password */}
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <h2 className="text-lg font-semibold text-text-dark mb-4">{t('settings.security_password')}</h2>
            <div className="space-y-3">
              <p className="text-sm text-text-secondary">
                {t('settings.security_managed_by_replit')}
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.open("https://replit.com/account", "_blank")}
                className="w-full sm:w-auto"
              >
                {t('settings.manage_security_on_replit')}
              </Button>
              <p className="text-xs text-text-secondary">
                {t('settings.security_includes')}
              </p>
            </div>
          </div>

          {/* Save Button */}
          <Button
            type="submit"
            className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white py-3 rounded-xl flex items-center justify-center space-x-2"
            disabled={updateProfileMutation.isPending}
          >
            <Save className="w-5 h-5" />
            <span>{updateProfileMutation.isPending ? t('settings.saving') : t('settings.save_changes')}</span>
          </Button>
        </form>
      </div>
    </div>
  );
}