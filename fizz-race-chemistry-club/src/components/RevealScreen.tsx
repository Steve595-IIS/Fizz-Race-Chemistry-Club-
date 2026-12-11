import { PLAY_NOW_URL, REVEAL_IMAGE_SRC } from '../introState';

export function RevealScreen() {
  return (
    <main
      data-testid="reveal-screen"
      className="fixed inset-0 z-30 bg-[#1a1d24] animate-[fadeIn_300ms_ease-out]"
    >
      <img
        src={REVEAL_IMAGE_SRC}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        draggable={false}
        className="absolute inset-0 h-full w-full scale-110 object-cover blur-2xl brightness-75 select-none md:hidden"
      />
      <img
        src={REVEAL_IMAGE_SRC}
        alt="Fizz Race Chemistry Club"
        referrerPolicy="no-referrer"
        draggable={false}
        className="relative h-full w-full object-contain object-center select-none md:object-cover"
      />

      <div className="pointer-events-none absolute inset-x-0 top-[66%] flex -translate-y-1/2 justify-center px-6 md:top-[74%]">
        <a
          href={PLAY_NOW_URL}
          target="_self"
          data-testid="play-now-button"
          className="font-display pointer-events-auto inline-flex min-h-[56px] shrink-0 items-center justify-center whitespace-nowrap rounded-2xl border-2 border-white bg-[#DB2777] px-10 py-4 text-xl font-bold tracking-wider text-white shadow-[0_6px_0_#9D174D,0_14px_30px_rgba(0,0,0,0.45)] transition-transform duration-150 ease-out hover:-translate-y-0.5 hover:bg-[#E11D74] active:translate-y-1 active:shadow-[0_2px_0_#9D174D,0_6px_14px_rgba(0,0,0,0.4)] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white sm:px-12 sm:text-2xl"
        >
          PLAY NOW
        </a>
      </div>
    </main>
  );
}
