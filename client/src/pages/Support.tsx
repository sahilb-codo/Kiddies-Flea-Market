import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useLocation } from "wouter";
import { ArrowLeft, Mail, MessageCircle, Bug, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

export default function Support() {
  const { t } = useTranslation();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user } = useAuth();
  
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Scroll to top when page loads
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!subject.trim() || !category || !message.trim()) {
      toast({
        title: t('support.error'),
        description: t('support.fill_all_fields'),
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/support', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          subject,
          category,
          message,
          userEmail: user?.email,
          userId: user?.id
        }),
      });

      if (!response.ok) throw new Error('Failed to submit support request');

      toast({
        title: t('support.success_title'),
        description: t('support.success_message'),
      });

      // Clear form
      setSubject("");
      setCategory("");
      setMessage("");
      
    } catch (error) {
      toast({
        title: t('support.error'),
        description: t('support.submit_error'),
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-cream pb-24">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 py-3 border-b border-light-gray/50">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/profile")}
            className="p-2"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className="text-lg font-semibold text-text-dark">{t('support.title')}</h1>
          <div className="w-9" />
        </div>
      </header>

      <div className="p-4 space-y-6">
        {/* Contact Options */}
        <div className="bg-white rounded-xl p-4 space-y-4">
          <h2 className="text-lg font-semibold text-text-dark">{t('support.quick_contact')}</h2>
          
          <div className="space-y-3">
            <a
              href="mailto:support@kiddiesfleamarket.ch"
              className="flex items-center space-x-3 p-3 bg-light-gray rounded-lg hover:bg-light-gray/80 transition-colors"
            >
              <Mail className="w-5 h-5 text-primary-teal" />
              <div>
                <div className="font-medium text-text-dark">Email</div>
                <div className="text-sm text-text-secondary">support@kiddiesfleamarket.ch</div>
              </div>
            </a>

            <div className="flex items-center space-x-3 p-3 bg-light-gray rounded-lg">
              <MessageCircle className="w-5 h-5 text-primary-teal" />
              <div>
                <div className="font-medium text-text-dark">{t('support.response_time')}</div>
                <div className="text-sm text-text-secondary">{t('support.response_promise')}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Support Form */}
        <div className="bg-white rounded-xl p-4">
          <h2 className="text-lg font-semibold text-text-dark mb-4">{t('support.report_issue')}</h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-text-dark mb-2">
                {t('support.category')} *
              </label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder={t('support.select_category')} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bug">
                    <div className="flex items-center space-x-2">
                      <Bug className="w-4 h-4" />
                      <span>{t('support.bug_report')}</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="feature">
                    <div className="flex items-center space-x-2">
                      <HelpCircle className="w-4 h-4" />
                      <span>{t('support.feature_request')}</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="account">
                    <div className="flex items-center space-x-2">
                      <Mail className="w-4 h-4" />
                      <span>{t('support.account_issue')}</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="other">
                    <div className="flex items-center space-x-2">
                      <MessageCircle className="w-4 h-4" />
                      <span>{t('support.other')}</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-text-dark mb-2">
                {t('support.subject')} *
              </label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder={t('support.subject_placeholder')}
                className="w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-text-dark mb-2">
                {t('support.message')} *
              </label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder={t('support.message_placeholder')}
                className="w-full min-h-[120px]"
              />
            </div>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-primary-teal hover:bg-primary-teal/90 text-white"
            >
              {isSubmitting ? t('support.submitting') : t('support.submit')}
            </Button>
          </form>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-xl p-4">
          <h2 className="text-lg font-semibold text-text-dark mb-4">{t('support.faq_title')}</h2>
          
          <div className="space-y-4">
            <div>
              <h3 className="font-medium text-text-dark mb-2">{t('support.faq_posting')}</h3>
              <p className="text-sm text-text-secondary">{t('support.faq_posting_answer')}</p>
            </div>
            
            <div>
              <h3 className="font-medium text-text-dark mb-2">{t('support.faq_messaging')}</h3>
              <p className="text-sm text-text-secondary">{t('support.faq_messaging_answer')}</p>
            </div>
            
            <div>
              <h3 className="font-medium text-text-dark mb-2">{t('support.faq_safety')}</h3>
              <p className="text-sm text-text-secondary">{t('support.faq_safety_answer')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}