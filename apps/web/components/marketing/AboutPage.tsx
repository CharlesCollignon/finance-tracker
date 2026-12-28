import { feedbackEmail } from "@/lib/feedback-email";
import { getLocale } from "@/lib/locale";
import { aboutCopyFor } from "@/components/marketing/about-copy";
import { AboutHero } from "@/components/marketing/about/AboutHero";
import { Bill } from "@/components/marketing/about/Bill";
import { Hats } from "@/components/marketing/about/Hats";
import { Run } from "@/components/marketing/about/Run";
import { TryBeta } from "@/components/marketing/about/TryBeta";
import { Band } from "@/components/marketing/kit/Band";
import { LitPhrase } from "@/components/marketing/kit/LitPhrase";
import { FadeUp, RiseWords } from "@/components/marketing/kit/reveal";

/**
 * Who makes Pluclair, told as a letter the page is scrolled through, a band
 * to each part: a greeting and a portrait, why it exists lit word by word,
 * the letter itself, the three trades lit one at a time, the run from the
 * first line of code to today drawn down the page, the bill rolling to 0,
 * and the beta to try. See « The Public Site » in DESIGN.md.
 */
export async function AboutPage({ isLoggedIn }: { isLoggedIn: boolean }) {
  const locale = await getLocale();
  const copy = aboutCopyFor(locale);

  return (
    <>
      <AboutHero copy={copy.hero} />

      <Band ground="sheet">
        <div className="site-in py-6 wide:py-14">
          <LitPhrase
            as="p"
            text={copy.why}
            className="max-w-[80rem] text-[clamp(3rem,8vw,8rem)] leading-[0.96]"
          />
        </div>
      </Band>

      <Band ground="wealth">
        <div className="site-in grid gap-x-16 gap-y-8 wide:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] wide:items-start">
          <RiseWords
            text={copy.letter.heading}
            className="site-big text-site-sub"
          />
          <div className="max-w-[46.25rem]">
            <div className="flex flex-col gap-7 text-xl leading-normal wide:pt-3 wide:text-[1.625rem] wide:leading-[1.45]">
              {copy.letter.paragraphs.map((paragraph, index) => (
                <FadeUp key={paragraph} delay={index * 0.06}>
                  <p>{paragraph}</p>
                </FadeUp>
              ))}
            </div>
            <RiseWords
              as="p"
              text={copy.letter.signature}
              className="site-big mt-10 text-site-sub"
            />
          </div>
        </div>
      </Band>

      <Hats copy={copy.hats} />
      <Run copy={copy.run} />
      <Bill copy={copy.bill} euroFirst={locale === "en"} />
      <TryBeta
        copy={copy.beta}
        isLoggedIn={isLoggedIn}
        email={feedbackEmail()}
      />
    </>
  );
}
