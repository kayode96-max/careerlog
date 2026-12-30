import {
  ArrowRight,
  BookOpenText,
  Bot,
  CheckSquare,
  Contrast,
  FileText,
  MessageSquare,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useCareerLog } from '../hooks/useCareerLog';

export function LandingPage() {
  const { navigate, toggleDarkMode } = useCareerLog();

  return (
    <div className="min-h-screen flex flex-col bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface">
      {/* Top Site Navigation */}
      <header className="sticky top-0 z-30 bg-light-surface/95 dark:bg-dark-surface/95 backdrop-blur-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg h-16 flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('landing')}
            className="flex items-center gap-gutter-sm shrink-0 whitespace-nowrap"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary">
              <BookOpenText className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-headline text-title-lg text-light-on-surface dark:text-dark-on-surface">
              CareerLog
            </span>
          </button>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label="Toggle light or dark mode"
              className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
            >
              <Contrast className="w-5 h-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center justify-center px-gutter-md py-2 min-h-[40px] rounded-md border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest font-label text-label-lg text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors whitespace-nowrap shrink-0"
            >
              Open web app
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero & 3-Step Explanation */}
      <main className="flex-1">
        <section className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg pt-gutter-xl pb-section md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-center">
            <div className="md:col-span-7 flex flex-col gap-gutter-lg">
              <div className="inline-flex items-center gap-gutter-xs self-start text-light-on-primary-container dark:text-dark-on-primary-container">
                <ShieldCheck className="w-4 h-4 shrink-0 text-light-primary dark:text-dark-primary" aria-hidden="true" />
                <span className="font-label text-label-md">
                  Free · Nothing posts without your approval
                </span>
              </div>

              <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-light-on-surface dark:text-dark-on-surface text-balance">
                Turn everyday wins into an updated CV and social posts.
              </h1>

              <p className="font-body text-body-lg text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty max-w-prose">
                Drop a certificate, project link, or quick voice note to our Telegram bot whenever you finish something. CareerLog organizes your record, extracts your skills, and drafts posts for you to review.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-gutter-md pt-gutter-xs">
                <button
                  type="button"
                  onClick={() => navigate('onboarding')}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 min-h-[48px] rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-90 transition-opacity whitespace-nowrap"
                >
                  <Send className="w-5 h-5" aria-hidden="true" />
                  <span>Start on Telegram</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('onboarding')}
                  className="inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-3.5 min-h-[48px] rounded-md bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-lg hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors whitespace-nowrap"
                >
                  <span>Set up web account</span>
                </button>
              </div>
            </div>

            {/* Calm Product Preview Card */}
            <div className="md:col-span-5">
              <article className="flex flex-col gap-gutter-md p-gutter-lg rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
                <div className="flex items-center justify-between gap-gutter-sm pb-gutter-sm border-b border-light-outline-variant dark:border-dark-outline-variant">
                  <div className="flex items-center gap-gutter-sm min-w-0">
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container shrink-0">
                      <Bot className="w-[18px] h-[18px]" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-title text-title-md truncate">@CareerLogBot</p>
                      <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        Telegram Assistant
                      </p>
                    </div>
                  </div>
                  <span className="font-label text-label-sm text-light-success dark:text-dark-success shrink-0">
                    Saved
                  </span>
                </div>

                <div className="p-gutter-md rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low">
                  <p className="font-body text-body-sm text-light-on-surface dark:text-dark-on-surface">
                    “Just passed my AWS Cloud Practitioner exam! Here’s the PDF.”
                  </p>
                </div>

                <div className="flex flex-col gap-gutter-sm">
                  <p className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Ready for your review:
                  </p>
                  <p className="font-label text-label-sm text-light-on-primary-container dark:text-dark-on-primary-container">
                    Cloud Architecture · AWS IAM · Cloud Security
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('drafts')}
                    className="flex items-center justify-between pt-gutter-xs text-light-primary dark:text-dark-primary hover:opacity-80 transition-opacity"
                  >
                    <span className="font-label text-label-md">3 post drafts + CV entry created</span>
                    <ArrowRight className="w-[18px] h-[18px] shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* 3-Step Explanation */}
        <section className="bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant py-section">
          <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col gap-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                How CareerLog works
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Built for busy students and early-career pros—capture in seconds, polish when you have time.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md items-stretch">
              <article className="h-full flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
                  <MessageSquare className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  1. Send a quick update
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Message @CareerLogBot on Telegram or upload a certificate, project, course, or event photo right here.
                </p>
              </article>

              <article className="h-full flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
                  <CheckSquare className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  2. Confirm skills &amp; drafts
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Edit extracted details, toggle skill tags, and choose between Short, Story, or Achievement post formats.
                </p>
              </article>

              <article className="h-full flex flex-col gap-gutter-sm p-gutter-lg rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline-variant dark:border-dark-outline-variant">
                <span className="inline-flex items-center justify-center w-10 h-10 rounded-md bg-light-primary-container dark:bg-dark-primary-container text-light-on-primary-container dark:text-dark-on-primary-container">
                  <FileText className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                  3. Publish or export CV
                </h3>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Approve posts to LinkedIn or X only when you’re ready, and download an up-to-date Word or PDF CV anytime.
                </p>
              </article>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-light-outline-variant dark:border-dark-outline-variant py-gutter-lg">
        <div className="max-w-5xl mx-auto px-gutter-md md:px-gutter-lg flex flex-col sm:flex-row items-center justify-between gap-gutter-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <p className="font-body text-body-sm">CareerLog · Free career record &amp; draft assistant</p>
          <p className="font-body text-body-sm">Your data stays yours. Export or delete anytime.</p>
        </div>
      </footer>
    </div>
  );
}
