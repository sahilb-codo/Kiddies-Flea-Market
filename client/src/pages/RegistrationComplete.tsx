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
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Save, Users, MessageSquare, Shield } from "lucide-react";
import { SWISS_CITIES, getCityDisplayName } from "@shared/cities";

const registrationSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phone: z.string().optional(),
  location: z.string().min(1, "Location is required"),
  preferredLanguage: z.string().min(1, "Language is required"),
  email: z.string().email("Please enter a valid email address"),
  emailFeatureUpdates: z.boolean().default(false),
  emailCommunityNews: z.boolean().default(false),
  emailSellerTips: z.boolean().default(false),
});

type RegistrationFormData = z.infer<typeof registrationSchema>;

export default function RegistrationComplete() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { t, i18n } = useTranslation();

  const form = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      firstName: (user as any)?.firstName || "",
      lastName: (user as any)?.lastName || "",
      phone: "",
      location: localStorage.getItem('userSelectedCity') || "Thalwil",
      preferredLanguage: i18n.language || "de",
      email: (user as any)?.email || "",
      emailFeatureUpdates: false,
      emailCommunityNews: false,
      emailSellerTips: false,
    },
  });

  const completeRegistrationMutation = useMutation({
    mutationFn: async (data: RegistrationFormData) => {
      return await apiRequest("/api/profile", "PUT", data);
    },
    onSuccess: () => {
      toast({
        title: t('registration.success_title'),
        description: t('registration.success_message'),
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/");
    },
    onError: (error) => {
      console.error("Registration completion error:", error);
      toast({
        title: t('registration.error_title'),
        description: t('registration.error_message'),
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: RegistrationFormData) => {
    completeRegistrationMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-teal/10 to-primary-orange/10 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="bg-primary-teal px-6 py-8 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-white rounded-full flex items-center justify-center">
            <Users className="w-8 h-8 text-primary-teal" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">
            {t('registration.complete_title')}
          </h1>
          <p className="text-primary-teal/80">
            {t('registration.complete_subtitle')}
          </p>
        </div>

        {/* Form */}
        <div className="p-6">
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Personal Information */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-text-dark mb-3">
                {t('registration.personal_info')}
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">{t('settings.first_name')}</Label>
                  <Input
                    id="firstName"
                    {...form.register("firstName")}
                    className="mt-1"
                    placeholder={t('registration.first_name_placeholder')}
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
                    placeholder={t('registration.last_name_placeholder')}
                  />
                  {form.formState.errors.lastName && (
                    <p className="text-red-500 text-sm mt-1">
                      {form.formState.errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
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
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="location">{t('settings.location')}</Label>
                  <Select
                    value={form.watch("location")}
                    onValueChange={(value) => form.setValue("location", value)}
                  >
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder={t('registration.select_location')} />
                    </SelectTrigger>
                    <SelectContent className="max-h-[200px]">
                      {SWISS_CITIES.map((city) => (
                        <SelectItem key={city.name} value={city.name}>
                          {getCityDisplayName(city)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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
                </div>
              </div>
            </div>

            {/* Email Preferences */}
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-text-dark mb-3">
                {t('registration.email_preferences')}
              </h2>
              
              <div className="bg-blue-50 p-4 rounded-lg">
                <p className="text-sm text-blue-800 mb-4">
                  {t('registration.email_consent_info')}
                </p>
              </div>
              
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

              <div className="bg-gray-50 p-3 rounded-lg mt-4">
                <p className="text-xs text-gray-700">
                  {t('registration.email_preferences_note')}
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white py-3 rounded-xl flex items-center justify-center space-x-2"
              disabled={completeRegistrationMutation.isPending}
            >
              <Save className="w-5 h-5" />
              <span>
                {completeRegistrationMutation.isPending 
                  ? t('registration.completing') 
                  : t('registration.complete_registration')}
              </span>
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}