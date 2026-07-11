import { useEffect, useMemo, useState } from 'react'
import type { SVGProps } from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  Menu,
  X,
  MapPin,
  Phone,
  Mail,
  CheckCircle2,
  Clock3,
  Trophy,
  BadgePercent,
  Flame,
  Users,
  GraduationCap,
  ArrowRight,
} from 'lucide-react'
import { enquiriesApi } from '../services/gym-api'
import { toApiClientError } from '../services/http'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import fitParadiseLogo from '../assets/fit-paradise-logo.png'
import landingBgImage from '../assets/landing-bg-image.png'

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
    title: 'Your Fitness Journey, Rewarded',
    kicker: '20% Off',
    description: 'Save 20% on annual memberships and take the next step toward a stronger, healthier you.',
    detail: 'Designed for those ready to stay consistent and maximize their progress year-round.',
    Icon: Flame,
  },
  {
    title: 'Buddy Referral',
    kicker: 'Bring a Friend',
    description: 'Bring a friend and both receive one free personal training session.',
    detail: 'Train with accountability and unlock an extra coaching session.',
    Icon: Users,
  },
  {
    title: 'Student Flex Pass',
    kicker: 'Student Deal',
    description: 'Special pricing for students with valid ID.',
    detail: 'Flexible access for students balancing classes, training, and recovery.',
    Icon: GraduationCap,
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

const memberStoryPhotoUrls = getLocalImageUrls(
  import.meta.glob<string>('../assets/member-stories/*.{png,jpg,jpeg,webp,avif}', {
    eager: true,
    import: 'default',
    query: '?url',
  }),
)

const trendingChampPhotoUrls = getLocalImageUrls(
  import.meta.glob<string>('../assets/trending-champs/*.{png,jpg,jpeg,webp,avif}', {
    eager: true,
    import: 'default',
    query: '?url',
  }),
)

const memberStories = Array.from(
  { length: Math.max(testimonials.length, memberStoryPhotoUrls.length) },
  (_, index) => ({
    name: testimonials[index]?.name ?? `Member ${index + 1}`,
    text: testimonials[index]?.text ?? 'Progress captured on the Fit Paradise training floor.',
    imageUrl: memberStoryPhotoUrls[index] ?? null,
  }),
)

const champSpotlights = [
  {
    name: 'Weekend Champion',
    title: 'Most Consistent',
    highlight: 'Power pose spotlight',
  },
  {
    name: 'Transformation Star',
    title: 'Best Progress',
    highlight: 'Classic strength pose',
  },
  {
    name: 'Arena Favorite',
    title: 'Crowd Energy',
    highlight: 'Physique pose feature',
  },
]

const trendingChamps = Array.from(
  { length: Math.max(champSpotlights.length, trendingChampPhotoUrls.length) },
  (_, index) => ({
    name: champSpotlights[index]?.name ?? `Trending Champ ${index + 1}`,
    title: champSpotlights[index]?.title ?? 'Gym Spotlight',
    highlight: champSpotlights[index]?.highlight ?? 'Posing highlight from the Fit Paradise floor',
    imageUrl: trendingChampPhotoUrls[index] ?? null,
  }),
)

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
  { label: 'Offers', href: '#offers' },
  { label: 'Champs', href: '#champs' },
  { label: 'Stories', href: '#stories' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About', href: '#about' },
  { label: 'Contact', href: '#contact' },
]

// Keep disabled until the WhatsApp enquiry handoff is ready to go live.
const WHATSAPP_ENQUIRY_ENABLED = true
const WHATSAPP_ENQUIRY_NUMBER = '919894835261'
const CONTACT_PHONE_DISPLAY = '+91 98948 35261'
const CONTACT_PHONE_TEL = '+919894835261'
const CONTACT_EMAIL = 'contact@fitparadise.com'

const socialLinks = [
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/fit._paradise?igsh=MWF2NWt6bWZjb3A5OA==',
    Icon: InstagramIcon,
    accent: 'from-fuchsia-500/30 via-rose-500/20 to-amber-400/25 hover:border-fuchsia-300/50 hover:text-fuchsia-100',
  },
  // {
  //   label: 'Facebook',
  //   href: 'https://www.facebook.com/',
  //   Icon: FacebookIcon,
  //   accent: 'from-blue-500/30 via-sky-500/20 to-cyan-400/25 hover:border-blue-300/50 hover:text-blue-100',
  // },
  // {
  //   label: 'Threads',
  //   href: 'https://www.threads.net/',
  //   Icon: ThreadsIcon,
  //   accent: 'from-white/20 via-slate-300/15 to-brand-300/20 hover:border-white/40 hover:text-white',
  // },
  {
    label: 'WhatsApp',
    href: `https://wa.me/${WHATSAPP_ENQUIRY_NUMBER}`,
    Icon: WhatsAppIcon,
    accent: 'from-green-500/30 via-emerald-400/20 to-lime-300/20 hover:border-green-300/50 hover:text-green-100',
  },
]

function InstagramIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <rect width="16" height="16" x="4" y="4" rx="4.5" />
      <circle cx="12" cy="12" r="3.4" />
      <circle cx="17" cy="7" r="1" fill="currentColor" stroke="none" />
    </svg>
  )
}

function WhatsAppIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" {...props}>
      <path d="M20 12a8 8 0 1 1-14.7 4.2L4 20l3.9-1.2A8 8 0 1 1 20 12Z" />
      <path d="M9.5 9.5c.2-.4.5-.5.8-.5h.3c.1 0 .3.1.4.4l.6 1.5c.1.2 0 .4-.1.5l-.4.5c.5 1 1.3 1.8 2.3 2.3l.5-.4c.1-.1.3-.2.5-.1l1.5.6c.3.1.4.3.4.4v.3c0 .3-.1.6-.5.8-.4.2-.9.3-1.4.2-2.7-.7-4.9-2.9-5.6-5.6-.1-.5 0-1 .2-1.4Z" />
    </svg>
  )
}

function ThreadsIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="1.9" {...props}>
      <path d="M16.6 10.5C16 6.8 13.6 5 10.9 5c-3.2 0-5.4 2.5-5.4 7s2.1 7 5.9 7c3.1 0 5.5-1.7 5.5-4.2 0-2.1-1.6-3.3-4.2-3.3h-1.4" />
      <path d="M14.6 13.1c.4 1.6-.6 3-2.5 3-1.5 0-2.6-.8-2.6-2s1-2 2.8-2c3.4 0 6.2 1.2 6.2 4.5" />
      <path d="M8.1 8.5c.9-1 2.1-1.5 3.5-1.5 2.8 0 5.5 1.8 6.8 5.2" />
    </svg>
  )
}

function getLocalImageUrls(modules: Record<string, string>): string[] {
  return Object.entries(modules)
    .sort(([firstPath], [secondPath]) => firstPath.localeCompare(secondPath))
    .map(([, url]) => url)
}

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

        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 lg:px-8">
          <a href="#home" className="flex shrink-0 items-center gap-3">
            <div className="rounded-[1.75rem] border border-white/10 bg-white/5 px-2 py-1 shadow-[0_0_24px_rgba(34,197,94,0.14)]">
              <img
                src={fitParadiseLogo}
                alt="Fit Paradise"
                className="h-14 w-auto object-contain sm:h-16 xl:h-[4.5rem]"
              />
            </div>
            <div className="hidden min-w-0 2xl:block">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.36em] text-brand-200/90">
                Elite Training Club
              </p>
              <p className="mt-1 text-sm font-medium text-slate-300">
                Built for strength, conditioning, and real transformation
              </p>
            </div>
          </a>

          <nav className="hidden flex-1 items-center justify-center xl:flex">
            <div className="flex items-center gap-1 rounded-full border border-white/10 bg-white/5 px-2 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-full px-3 py-2 text-sm font-medium text-slate-200 transition hover:bg-brand-400/15 hover:text-brand-200"
                >
                  {item.label}
                </a>
              ))}
              {/* <Link to="/login" className="text-slate-200 transition hover:text-brand-300">
                Login
              </Link> */}
            </div>
          </nav>

          <div className="flex items-center gap-2 xl:shrink-0">
            <div className="hidden rounded-full border border-brand-300/20 bg-brand-400/10 px-3 py-2 text-left shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] sm:block 2xl:px-4">
              <div className="min-w-0">
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-brand-200">Open Time</p>
                <p className="whitespace-nowrap text-sm font-semibold text-white">5 AM to 11 PM</p>
              </div>
            </div>
            {/* <Link to="/login">
              <Button className="hidden rounded-full bg-accent-600 px-5 py-2 text-sm font-bold text-white hover:bg-accent-500 sm:inline-flex">
                Login
              </Button>
            </Link> */}
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/5 text-slate-100 shadow-[0_10px_24px_rgba(2,6,23,0.28)] transition hover:border-brand-300/40 hover:bg-brand-400/10 xl:hidden"
              aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {mobileNavOpen ? (
          <div className="relative border-t border-white/10 bg-slate-900/95 xl:hidden">
            <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(34,197,94,0.08),transparent_45%)]" />
            <div className="relative mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4">
              <div className="rounded-2xl border border-brand-300/20 bg-brand-400/10 px-4 py-3 text-sm font-medium text-brand-50">
                <span className="font-semibold text-brand-100">Open daily:</span> 5 AM to 11 PM
              </div>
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

        <section id="offers" className="relative overflow-hidden bg-slate-900/70 py-16">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.16),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(245,158,11,0.16),transparent_24%)]" />
          <div className="relative mx-auto max-w-6xl px-4 lg:px-8">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.22em] text-amber-100">
                  <BadgePercent size={16} />
                  Limited-Time Offers
                </p>
                <h2 className="mt-4 max-w-3xl font-display text-3xl font-semibold sm:text-4xl">
                  Join now and lock in more value from day one.
                </h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300 sm:text-base">
                  Clear deals, fast enquiry, and practical benefits that make the first step easier.
                </p>
              </div>
              <a href="#contact" className="inline-flex">
                <Button className="rounded-full bg-brand-500 px-6 py-3 text-white hover:bg-brand-400">
                  Claim an Offer
                  <ArrowRight size={18} />
                </Button>
              </a>
            </div>

            <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(20rem,0.85fr)]">
              <article className="group relative overflow-hidden rounded-2xl border border-brand-300/30 bg-gradient-to-br from-brand-500/24 via-slate-950 to-slate-950 p-6 shadow-[0_24px_70px_rgba(2,6,23,0.4)] sm:p-8">
                <div className="absolute right-0 top-0 h-32 w-32 translate-x-10 -translate-y-10 rounded-full bg-amber-300/20 blur-2xl" />
                <div className="relative">
                  <p className="inline-flex items-center gap-2 rounded-full border border-brand-200/25 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-brand-100">
                    <Flame size={15} />
                    Featured Deal
                  </p>
                  <div className="mt-8 grid gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-end">
                    <div>
                      <p className="font-display text-6xl font-bold leading-none text-white sm:text-7xl">20%</p>
                      <p className="mt-2 text-lg font-semibold uppercase tracking-[0.22em] text-amber-100">Off Annual</p>
                    </div>
                    <div>
                      <h3 className="font-display text-2xl font-semibold text-white sm:text-3xl">{offers[0].title}</h3>
                      <p className="mt-3 text-sm leading-6 text-slate-200">{offers[0].description}</p>
                      <p className="mt-2 text-sm leading-6 text-slate-300">{offers[0].detail}</p>
                    </div>
                  </div>

                  <div className="mt-7 grid gap-3 sm:grid-cols-3">
                    {['Annual savings', 'Priority bookings', 'Goal tracking'].map((item) => (
                      <div key={item} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <CheckCircle2 size={18} className="text-brand-200" />
                        <p className="mt-3 text-sm font-semibold text-white">{item}</p>
                      </div>
                    ))}
                  </div>

                  <a href="#contact" className="mt-7 inline-flex">
                    <Button variant="secondary" className="rounded-full border-brand-200/30 bg-white/10 px-6 py-3 text-white hover:bg-white/20">
                      Reserve My Offer
                      <ArrowRight size={18} />
                    </Button>
                  </a>
                </div>
              </article>

              <div className="grid gap-4">
                {offers.slice(1).map((offer) => {
                  const Icon = offer.Icon

                  return (
                    <article
                      key={offer.title}
                      className="group rounded-2xl border border-white/10 bg-white/[0.05] p-5 shadow-[0_18px_46px_rgba(2,6,23,0.24)] transition duration-300 hover:-translate-y-1 hover:border-brand-300/30 hover:bg-brand-400/10"
                    >
                      <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-brand-300/20 bg-brand-400/10 text-brand-100">
                          <Icon size={21} />
                        </div>
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-200">{offer.kicker}</p>
                          <h3 className="mt-2 font-display text-xl font-semibold text-white">{offer.title}</h3>
                          <p className="mt-2 text-sm leading-6 text-slate-300">{offer.description}</p>
                          <p className="mt-2 text-sm leading-6 text-slate-400">{offer.detail}</p>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          </div>
        </section>

        <section id="champs" className="relative overflow-hidden bg-slate-950 py-16">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(34,197,94,0.14),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(245,158,11,0.12),transparent_24%)]" />
          <div className="relative mx-auto max-w-6xl px-4 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-brand-300">
                  <Trophy size={16} />
                  Trending Champs
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold">Posing Highlights</h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-slate-300">
                A weekly spotlight for members bringing confidence, form, and stage energy into the gym.
              </p>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {trendingChamps.map((champ, index) => (
                <article
                  key={champ.name}
                  className="group relative min-h-[25rem] overflow-hidden rounded-2xl border border-white/10 bg-slate-950 shadow-[0_24px_60px_rgba(2,6,23,0.32)]"
                >
                  {champ.imageUrl ? (
                    <img
                      src={champ.imageUrl}
                      alt={`${champ.name} posing at Fit Paradise`}
                      className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-brand-900 via-slate-900 to-slate-950">
                      <div className="absolute inset-6 rounded-full border border-brand-300/20 bg-brand-300/5" />
                      <div className="absolute bottom-20 left-1/2 h-36 w-24 -translate-x-1/2 rounded-t-full border border-brand-300/25 bg-brand-400/10" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/38 to-transparent" />
                  <div className="relative flex h-full min-h-[25rem] flex-col justify-between p-5">
                    <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-brand-100 backdrop-blur-sm">
                      <span className="font-display text-sm font-bold">0{index + 1}</span>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-200">{champ.title}</p>
                      <h3 className="mt-2 font-display text-2xl font-semibold text-white">{champ.name}</h3>
                      <p className="mt-2 text-sm text-slate-300">{champ.highlight}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="stories" className="mx-auto max-w-6xl px-4 py-16 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-300">Member Wall</p>
              <h2 className="mt-2 font-display text-3xl font-semibold">Member Stories</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-slate-300">
              Real progress from members training on the Fit Paradise floor.
            </p>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {memberStories.map((item) => (
              <article key={item.name} className="card group overflow-hidden bg-slate-900/70">
                <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-br from-brand-900/70 via-slate-900 to-slate-950">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={`${item.name} member story`}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center">
                      <div className="flex h-20 w-20 items-center justify-center rounded-full border border-brand-300/25 bg-brand-400/10 font-display text-2xl font-semibold text-brand-100">
                        {item.name
                          .split(' ')
                          .map((part) => part[0])
                          .join('')}
                      </div>
                    </div>
                  )}
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-slate-950/90 to-transparent" />
                </div>
                <div className="p-5">
                  <p className="text-sm leading-6 text-slate-300">"{item.text}"</p>
                  <p className="mt-4 text-sm font-semibold text-brand-200">{item.name}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="pricing" className="bg-slate-900/70 py-16">
          <div className="mx-auto max-w-6xl px-4 lg:px-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-300">Pick Your Plan</p>
                <h2 className="mt-2 font-display text-3xl font-semibold">Membership Pricing</h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-slate-300">
                Choose the plan that matches your training timeline.
              </p>
            </div>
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
                  <a href="#contact" className="mt-6">
                    <Button variant="secondary" className="w-full rounded-full border-white/20 bg-white/10 text-white hover:bg-white/20">
                      Enquire
                    </Button>
                  </a>
                </article>
              ))}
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

        <section id="contact" className="bg-slate-900/70 py-16">
          <div className="mx-auto grid max-w-6xl gap-8 px-4 lg:grid-cols-2 lg:px-8">
            <div>
              <h2 className="font-display text-3xl font-semibold">Location & Contact</h2>
              <div className="mt-6 space-y-3 text-slate-300">
                <p className="flex items-start gap-2"><MapPin size={18} className="mt-1 text-brand-300" /> KRS building, opposite to Banneri Amman hospital, Sirumugai, Tamil Nadu 641302</p>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`tel:${CONTACT_PHONE_TEL}`}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:border-brand-300/30 hover:bg-brand-400/10 hover:text-brand-100"
                  >
                    <Phone size={18} className="text-brand-300" />
                    <span>{CONTACT_PHONE_DISPLAY}</span>
                  </a>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-200 transition hover:border-brand-300/30 hover:bg-brand-400/10 hover:text-brand-100"
                  >
                    <Mail size={18} className="text-brand-300" />
                    <span>{CONTACT_EMAIL}</span>
                  </a>
                </div>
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

        <section className="mx-auto max-w-6xl px-4 py-12 lg:px-8">
          <div className="rounded-2xl border border-brand-300/20 bg-brand-500/10 p-5 text-center sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-200">Motivational Focus</p>
            <p className="mt-3 text-lg font-medium leading-8 text-brand-50 sm:text-xl">"{activeQuote}"</p>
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
                <div className="mt-7">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-200">Follow Us</h3>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {socialLinks.map(({ label, href, Icon, accent }) => (
                      <a
                        key={label}
                        href={href}
                        target="_blank"
                        rel="noreferrer"
                        title={label}
                        aria-label={`Open Fit Paradise on ${label}`}
                        className={`group relative inline-flex h-12 w-12 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br ${accent} text-slate-100 shadow-[0_14px_30px_rgba(2,6,23,0.28)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_36px_rgba(34,197,94,0.18)]`}
                      >
                        <span className="absolute inset-0 bg-white/0 transition group-hover:bg-white/10" />
                        <Icon className="relative h-5 w-5 transition duration-300 group-hover:scale-110" />
                        <span className="sr-only">{label}</span>
                      </a>
                    ))}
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
                    <div className="flex items-center gap-3 text-sm text-slate-200">
                      <a
                        href={`tel:${CONTACT_PHONE_TEL}`}
                        className="flex min-w-0 flex-1 items-center gap-3 transition hover:text-brand-100"
                      >
                        <Phone size={18} className="shrink-0 text-brand-300" />
                        <span>{CONTACT_PHONE_DISPLAY}</span>
                      </a>
                    </div>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                    <div className="flex items-center gap-3 text-sm text-slate-200">
                      <a
                        href={`mailto:${CONTACT_EMAIL}`}
                        className="flex min-w-0 flex-1 items-center gap-3 transition hover:text-brand-100"
                      >
                        <Mail size={18} className="shrink-0 text-brand-300" />
                        <span className="truncate">{CONTACT_EMAIL}</span>
                      </a>
                    </div>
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
