import { useEffect, useMemo, useState } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Link } from 'react-router-dom'
import { Menu, X, MapPin, Phone, Mail, CheckCircle2, Clock3 } from 'lucide-react'
import { enquiriesApi } from '../services/gym-api'
import { toApiClientError } from '../services/http'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import fitParadiseLogo from '../assets/fit-paradise-logo.png'
import landingBgImage from '../assets/landing-bg-image.png'
import { fa } from 'zod/v4/locales'

void Link

const plans = [
  {
    id: 'monthly',
    title: 'Monthly Plan',
    price: 'INR 849',
    features: ['Unlimited gym floor access', 'Trainer consultations', 'Locker access'],
  },
  {
    id: 'quarterly',
    title: 'Quarterly Plan',
    price: 'INR 2,499',
    features: ['Everything in Monthly', 'Personalized workout chart', 'Nutrition guidance'],
  },
  {
    id: 'annual',
    title: 'Annual Plan',
    price: 'INR 8,999',
    features: ['Everything in Quarterly', 'Priority class bookings', 'Transformation tracking'],
  },
]

const offers = [
  {
    title: 'Summer Shred Offer',
    description: 'Get 20% off on annual memberships till June 30.',
  },
  {
    title: 'Buddy Referral',
    description: 'Bring a friend and both receive one free personal training session.',
  },
  {
    title: 'Student Flex Pass',
    description: 'Special pricing for students with valid ID.',
  },
]

const quotes = [
  "Your body can stand almost anything. It's your mind that you have to convince.",
  'No pain, no gain.',
  'Success starts with self-discipline.',
]

const testimonials = [
  {
    name: 'Rahul J',
    text: 'Lost 11kg in 4 months with trainer-led strength sessions and accountability check-ins.',
  },
  {
    name: 'Asha P',
    text: 'The coaches are disciplined and supportive. The atmosphere keeps me consistent every week.',
  },
  {
    name: 'Neha V',
    text: 'Best mix of equipment quality and coaching guidance in the area.',
  },
]

const enquirySchema = z.object({
  name: z.string().trim().min(1, 'Name is required.'),
  mobileNumber: z
    .string()
    .trim()
    .min(1, 'Mobile Number is required.')
    .regex(/^\d{10}$/, 'Mobile Number must be 10 digits.'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required.')
    .email('Invalid email format.'),
  message: z.string().trim().min(1, 'Message is required.').max(1000),
})

type EnquiryFormValues = z.infer<typeof enquirySchema>

const navItems = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#about' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Offers', href: '#offers' },
  { label: 'Contact', href: '#contact' },
]

// Keep disabled until the WhatsApp enquiry handoff is ready to go live.
const WHATSAPP_ENQUIRY_ENABLED = true
const WHATSAPP_ENQUIRY_NUMBER = '919894835261'
const DASHBOARD_ENQUIRY_ENABLED = false

function buildWhatsAppEnquiryUrl(values: EnquiryFormValues): string {
  const message = [
    'New Gym Enquiry',
    `Name: ${values.name}`,
    `Mobile Number: ${values.mobileNumber}`,
    `Email: ${values.email}`,
    `Message: ${values.message}`,
  ].join('\n')

  return `https://wa.me/${WHATSAPP_ENQUIRY_NUMBER}?text=${encodeURIComponent(message)}`
}

export function LandingPage() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const [activeQuoteIndex, setActiveQuoteIndex] = useState(0)
  const [submitMessage, setSubmitMessage] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    setError,
    clearErrors,
    formState: { errors, isSubmitting },
  } = useForm<EnquiryFormValues>({
    resolver: zodResolver(enquirySchema),
  })

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveQuoteIndex((index) => (index + 1) % quotes.length)
    }, 4500)

    return () => window.clearInterval(timer)
  }, [])

  const activeQuote = useMemo(() => quotes[activeQuoteIndex], [activeQuoteIndex])

  const onSubmitEnquiry = async (values: EnquiryFormValues): Promise<void> => {
    setSubmitMessage(null)
    clearErrors()

     if (WHATSAPP_ENQUIRY_ENABLED) {
        window.location.assign(buildWhatsAppEnquiryUrl(values))
      }
else{
try {
      await enquiriesApi.publicSubmit(values)
      setSubmitMessage('Thanks for your enquiry. Our team will contact you shortly.')
      reset()

     
    } catch (error) {
      const apiError = toApiClientError(error)
      let hasFieldErrors = false

      for (const [field, message] of Object.entries(apiError.fieldErrors)) {
        if (field === 'name' || field === 'mobileNumber' || field === 'email' || field === 'message') {
          setError(field as keyof EnquiryFormValues, { type: 'server', message })
          hasFieldErrors = true
        }
      }

      setSubmitMessage(apiError.fieldErrors.general || (hasFieldErrors ? null : apiError.message))
    }
}
    
  }

  return (
    <div className="bg-slate-950 text-slate-100">
      <header className="sticky top-0 z-50 overflow-hidden border-b border-brand-400/15 bg-slate-950/85 shadow-[0_18px_40px_rgba(2,6,23,0.38)] backdrop-blur-xl">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-300/80 to-transparent" />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.16),transparent_34%),radial-gradient(circle_at_top_right,rgba(255,255,255,0.08),transparent_22%)]" />

        <div className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 lg:px-8">
          <a href="#home" className="flex shrink-0 items-center gap-3">
            <div className="rounded-[1.75rem] border border-white/10 bg-white/5 px-2 py-1 shadow-[0_0_24px_rgba(34,197,94,0.14)]">
              <img
                src={fitParadiseLogo}
                alt="Fit Paradise"
                className="h-14 w-auto object-contain sm:h-16 lg:h-[4.5rem]"
              />
            </div>
            <div className="hidden min-w-0 lg:block">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.36em] text-brand-200/90">
                Elite Training Club
              </p>
              <p className="mt-1 text-sm font-medium text-slate-300">
                Built for strength, conditioning, and real transformation
              </p>
            </div>
          </a>

          <nav className="hidden flex-1 items-center justify-center lg:flex">
            <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-brand-400/15 hover:text-brand-200"
                >
                  {item.label}
                </a>
              ))}
              {/* <Link to="/login" className="text-slate-200 transition hover:text-brand-300">
                Login
              </Link> */}
            </div>
          </nav>

          <div className="flex items-center gap-2 lg:shrink-0">
            <div className="hidden rounded-full border border-brand-300/20 bg-brand-400/10 px-4 py-2 text-right lg:block">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-brand-200">Open Daily</p>
              <p className="mt-1 text-sm font-semibold text-white">5 AM to 11 PM</p>
            </div>
            {/* <Link to="/login">
              <Button className="hidden rounded-full bg-accent-600 px-5 py-2 text-sm font-bold text-white hover:bg-accent-500 sm:inline-flex">
                Login
              </Button>
            </Link> */}
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-slate-100 shadow-[0_10px_24px_rgba(2,6,23,0.28)] transition hover:border-brand-300/40 hover:bg-brand-400/10 lg:hidden"
              aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileNavOpen ? (
          <div className="relative border-t border-white/10 bg-slate-900/95 lg:hidden">
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(34,197,94,0.08),transparent_45%)]" />
            <div className="relative mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-2xl border border-transparent bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:border-brand-300/25 hover:bg-brand-400/10"
                  onClick={() => setMobileNavOpen(false)}
                >
                  {item.label}
                </a>
              ))}
              {/* <Link
                to="/login"
                className="rounded-lg px-3 py-2 text-sm text-slate-100 hover:bg-white/10"
                onClick={() => setMobileNavOpen(false)}
              >
                Login
              </Link> */}
            </div>
          </div>
        ) : null}
      </header>

      <main>
        <section
          id="home"
          className="relative overflow-hidden"
          style={{
            backgroundImage:
              `linear-gradient(120deg, rgba(2, 6, 23, 0.88), rgba(6, 78, 59, 0.78)), url(${landingBgImage})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="mx-auto max-w-6xl px-4 py-24 lg:px-8 lg:py-32">
            <p className="inline-flex rounded-full border border-brand-300/40 bg-brand-400/20 px-4 py-1 text-xs uppercase tracking-[0.2em] text-brand-200">
              Strength. Discipline. Results.
            </p>
            <h1 className="mt-5 max-w-3xl font-display text-4xl font-bold leading-tight sm:text-5xl lg:text-6xl">
              Fit Paradise - Arena
            </h1>
            <p className="mt-5 max-w-2xl text-base text-slate-200 sm:text-lg">
              Where dedication meets opportunity, and every workout brings you closer to your goals.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {/* <Link to="/register">
                <Button className="rounded-full bg-brand-500 px-6 py-3 text-white hover:bg-brand-400">Join Now</Button>
              </Link> */}
              <a href="#contact">
                <Button variant="secondary" className="rounded-full border-white/30 bg-white/10 px-6 py-3 text-white hover:bg-white/20">
                  Enquire Now
                </Button>
              </a>
            </div>
          </div>
        </section>

        <section id="about" className="mx-auto max-w-6xl px-4 py-16 lg:px-8">
          <h2 className="font-display text-3xl font-semibold">About The Gym</h2>
          <p className="mt-3 max-w-3xl text-slate-300">
            We are a full-service fitness space focused on sustainable progress with expert trainers, structured workouts, and member-first support.
          </p>

          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <article className="card bg-slate-900/70 p-5">
              <h3 className="font-semibold text-brand-200">Facilities</h3>
              <p className="mt-2 text-sm text-slate-300">Spacious workout zones, steam room, locker rooms, and recovery corners.</p>
            </article>
            <article className="card bg-slate-900/70 p-5">
              <h3 className="font-semibold text-brand-200">Equipment</h3>
              <p className="mt-2 text-sm text-slate-300">Top-grade cardio, free weights, resistance machines, and functional rigs.</p>
            </article>
            <article className="card bg-slate-900/70 p-5">
              <h3 className="font-semibold text-brand-200">Trainers</h3>
              <p className="mt-2 text-sm text-slate-300">Certified strength, mobility, fat-loss, and transformation specialists.</p>
            </article>
            <article className="card bg-slate-900/70 p-5">
              <h3 className="font-semibold text-brand-200">Membership Benefits</h3>
              <p className="mt-2 text-sm text-slate-300">Goal tracking, periodic assessments, group sessions, and focused coaching.</p>
            </article>
          </div>
        </section>

        <section id="pricing" className="bg-slate-900/70 py-16">
          <div className="mx-auto max-w-6xl px-4 lg:px-8">
            <h2 className="font-display text-3xl font-semibold">Membership Pricing</h2>
            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              {plans.map((plan) => (
                <article key={plan.id} className="card flex h-full flex-col bg-slate-950/70 p-6">
                  <h3 className="font-display text-2xl font-semibold">{plan.title}</h3>
                  <p className="mt-2 text-3xl font-bold text-brand-300">{plan.price}</p>
                  <ul className="mt-5 space-y-2 text-sm text-slate-300">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 text-brand-300" size={16} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                  {/* <div className="mt-6">
                    <Link to="/register">
                      <Button className="w-full">Join</Button>
                    </Link>
                  </div> */}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="offers" className="mx-auto max-w-6xl px-4 py-16 lg:px-8">
          <h2 className="font-display text-3xl font-semibold">Current Offers</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((offer) => (
              <article key={offer.title} className="card bg-gradient-to-br from-brand-900/70 to-brand-700/50 p-5">
                <h3 className="font-semibold">{offer.title}</h3>
                <p className="mt-2 text-sm text-brand-50">{offer.description}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-slate-900/70 py-16">
          <div className="mx-auto max-w-6xl px-4 lg:px-8">
            <h2 className="font-display text-3xl font-semibold">Motivational Focus</h2>
            <p className="mt-5 rounded-2xl border border-brand-300/25 bg-brand-500/10 p-6 text-xl font-medium text-brand-100 transition duration-500">
              "{activeQuote}"
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-16 lg:px-8">
          <h2 className="font-display text-3xl font-semibold">Member Stories</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {testimonials.map((item) => (
              <article key={item.name} className="card bg-slate-900/70 p-5">
                <p className="text-sm text-slate-300">"{item.text}"</p>
                <p className="mt-4 text-sm font-semibold text-brand-200">{item.name}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="contact" className="bg-slate-900/70 py-16">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-2 lg:px-8">
            <div>
              <h2 className="font-display text-3xl font-semibold">Location & Contact</h2>
              <div className="mt-6 space-y-3 text-slate-300">
                <p className="flex items-start gap-2"><MapPin size={18} className="mt-1 text-brand-300" /> KRS building, opposite to Banneri Amman hospital, Sirumugai, Tamil Nadu 641302</p>
                <p className="flex items-center gap-2"><Phone size={18} className="text-brand-300" /> +91 98948 35261</p>
                <p className="flex items-center gap-2"><Mail size={18} className="text-brand-300" /> contact@gymbro.fit</p>
              </div>
              <div className="mt-5 overflow-hidden rounded-2xl border border-white/10">
                <iframe
                  title="Gym location map"
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3912.2772539258945!2d77.0032794!3d11.314434199999999!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3ba8ef005de340fd%3A0xe153ae53ae6cf6d3!2sFIT%20PARADISE%20--%20SIRUMUGAI!5e0!3m2!1sen!2sin!4v1780470987497!5m2!1sen!2sin"
                  className="h-72 w-full border-0"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>

            <div className="card bg-slate-950/70 p-6">
              <h3 className="font-display text-2xl font-semibold">Enquiry Form</h3>
              <p className="mt-2 text-sm text-slate-300">Tell us your fitness goal and our team will get in touch.</p>

              <form className="mt-5 space-y-3" onSubmit={handleSubmit(onSubmitEnquiry)}>
                <div>
                  <label className="mb-1 block text-sm font-medium">Name</label>
                  <Input {...register('name')} />
                  {errors.name ? <p className="mt-1 text-xs text-rose-400">{errors.name.message}</p> : null}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">Mobile Number</label>
                  <Input inputMode="numeric" maxLength={10} {...register('mobileNumber')} />
                  {errors.mobileNumber ? <p className="mt-1 text-xs text-rose-400">{errors.mobileNumber.message}</p> : null}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">Email</label>
                  <Input {...register('email')} />
                  {errors.email ? <p className="mt-1 text-xs text-rose-400">{errors.email.message}</p> : null}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium">Message</label>
                  <textarea
                    className="input min-h-28 py-2"
                    {...register('message')}
                  />
                  {errors.message ? <p className="mt-1 text-xs text-rose-400">{errors.message.message}</p> : null}
                </div>

                {submitMessage ? <p className="rounded-xl bg-white/10 px-3 py-2 text-sm">{submitMessage}</p> : null}

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Submitting...' : 'Send Enquiry'}
                </Button>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative overflow-hidden border-t border-white/10 bg-slate-950">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.16),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.08),transparent_26%)]" />

        <div className="relative mx-auto max-w-6xl px-4 py-12 lg:px-8">
          <div className="rounded-[2rem] border border-white/10 bg-white/[0.04] p-6 shadow-[0_24px_60px_rgba(2,6,23,0.32)] backdrop-blur-sm sm:p-8">
            <div className="grid gap-10 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.9fr)_minmax(0,1fr)]">
              <div>
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                  <a href="#home" className="inline-flex items-center">
                    <img
                      src={fitParadiseLogo}
                      alt="Fit Paradise"
                      className="h-16 w-auto object-contain sm:h-20"
                    />
                  </a>
                  <div className="space-y-2">
                    <p className="text-[0.72rem] font-semibold uppercase tracking-[0.34em] text-brand-200">Train Harder</p>
                    <h3 className="font-display text-2xl font-semibold text-white">Built Like a Performance Floor</h3>
                  </div>
                </div>
                <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300">
                  Fit Paradise is built for members who want serious training, structured support, and a motivating environment that helps them stay consistent.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <div className="rounded-full border border-brand-300/20 bg-brand-400/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-brand-100">
                    Strength Zone
                  </div>
                  <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-slate-200">
                    Expert Coaching
                  </div>
                  <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-slate-200">
                    Open 7 Days
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-200">Quick Links</h3>
                <div className="mt-5 space-y-3">
                  {navItems.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200 transition hover:border-brand-300/25 hover:bg-brand-400/10 hover:text-brand-100"
                    >
                      <span>{item.label}</span>
                      <span className="text-brand-300">/</span>
                    </a>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-200">Contact & Hours</h3>
                <div className="mt-5 space-y-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="flex items-start gap-3 text-sm text-slate-200">
                      <MapPin size={18} className="mt-0.5 shrink-0 text-brand-300" />
                      <span>KRS building, opposite to Banneri Amman hospital, Sirumugai, Tamil Nadu 641302</span>
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="flex items-center gap-3 text-sm text-slate-200">
                      <Phone size={18} className="shrink-0 text-brand-300" />
                      <span>+91 98948 35261</span>
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <p className="flex items-center gap-3 text-sm text-slate-200">
                      <Mail size={18} className="shrink-0 text-brand-300" />
                      <span>contact@fitparadise.com</span>
                    </p>
                  </div>
                  <div className="rounded-2xl border border-brand-300/20 bg-brand-400/10 p-4">
                    <p className="flex items-center gap-3 text-sm font-medium text-brand-50">
                      <Clock3 size={18} className="shrink-0 text-brand-200" />
                      <span>Open daily: 5:00 AM to 11:00 PM</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-5 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <p>© {new Date().getFullYear()} Fit Paradise. All rights reserved.</p>
              <p className="text-slate-300">Strength. Discipline. Results.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
