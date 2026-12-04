export function StorybookMoonScene({ isScanning = false }: { isScanning?: boolean }) {
  return (
    <div className="animate-hero-rise relative mx-auto w-full max-w-[540px] select-none" style={{ animationDelay: "120ms" }}>
      <svg
        viewBox="0 0 540 420"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
        role="img"
        aria-label="Hand-drawn Halloween field-guide illustration showing a horned owl perched on a gnarled oak branch in front of a burnt harvest moon, bats, and distant graveyard stones"
      >
        {/* Organic burnt harvest orange sky silhouette anchored cleanly to right hero */}
        <path
          d="M150 388C118 352 84 316 104 268C124 220 154 224 166 172C178 122 208 78 266 72C318 66 336 106 382 96C432 84 476 112 496 164C516 218 528 242 522 302C518 344 504 374 486 392L150 388Z"
          fill="#E95D06"
        />

        {/* Concentric harvest orange glow halos framing parchment moon */}
        <circle
          cx="396"
          cy="252"
          r="116"
          fill="#EE7210"
          opacity="0.72"
          style={{ transformOrigin: "396px 252px" }}
          className={isScanning ? "animate-moon-pulse" : "animate-moon-breathe"}
        />
        <circle
          cx="396"
          cy="252"
          r="94"
          fill="#F28522"
          opacity="0.68"
          style={{ transformOrigin: "396px 252px", animationDelay: "-2.5s" }}
          className={isScanning ? "animate-moon-pulse" : "animate-moon-breathe"}
        />

        {/* Parchment harvest moon */}
        <circle cx="396" cy="252" r="72" fill="#FEEDCD" />
        {/* Moon surface textures derived from vintage poster plates */}
        <path
          d="M366 198C382 206 376 226 356 230C342 232 338 216 348 204C355 196 361 195 366 198Z"
          fill="#F5D59E"
          opacity="0.65"
        />
        <path
          d="M424 218C446 230 452 258 432 276C414 290 392 272 406 250C414 238 410 222 424 218Z"
          fill="#F5D59E"
          opacity="0.58"
        />
        <circle cx="386" cy="284" r="14" fill="#F5D59E" opacity="0.52" />
        <circle cx="436" cy="288" r="7" fill="#F5D59E" opacity="0.48" />

        {/* Distant soaring bats with gentle asynchronous glide */}
        <path
          d="M234 128C240 120 248 122 252 127C256 120 266 120 270 128C262 129 258 134 252 138C246 134 241 129 234 128Z"
          fill="#1B1615"
          className="animate-bat-glide"
          style={{ animationDuration: "6.2s", animationDelay: "-1.1s" }}
        />
        <path
          d="M342 152C346 146 352 147 355 151C358 146 365 146 368 152C362 153 359 156 355 159C351 156 347 153 342 152Z"
          fill="#1B1615"
          className="animate-bat-glide"
          style={{ animationDuration: "5.4s", animationDelay: "-3.4s" }}
        />
        <path
          d="M286 168C289 164 293 165 295 167C297 164 301 164 304 168C300 168 298 171 295 173C292 171 290 168 286 168Z"
          fill="#1B1615"
          className="animate-bat-glide"
          style={{ animationDuration: "7.1s", animationDelay: "-2.2s" }}
        />

        {/* Sweeping gnarled tree limb & fine twigs */}
        <path
          d="M46 392C102 362 156 322 212 292C262 264 328 248 378 210C412 184 446 168 482 156"
          stroke="#1B1615"
          strokeWidth="15"
          strokeLinecap="round"
        />
        <path
          d="M174 316C162 272 148 234 160 190M158 248C132 224 120 202 112 178M198 298C222 280 242 256 250 232"
          stroke="#1B1615"
          strokeWidth="6.5"
          strokeLinecap="round"
        />
        <path
          d="M312 252C342 278 394 292 448 308M364 270C374 296 376 318 370 338M422 180C440 162 454 146 468 128"
          stroke="#1B1615"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <path
          d="M160 190C168 170 178 154 190 144M160 190C148 170 138 158 126 150M250 232C260 214 268 200 282 192M448 308C466 318 478 326 488 334"
          stroke="#1B1615"
          strokeWidth="3"
          strokeLinecap="round"
        />

        {/* Sentinel Horned Owl perched boldly on branch */}
        <g transform="translate(248, 174)">
          <path d="M26 84L36 112L46 84Z" fill="#161110" />
          <ellipse cx="36" cy="56" rx="28" ry="34" fill="#1B1615" />
          {/* Feather breast highlights */}
          <path
            d="M24 48C28 52 32 52 36 48M36 48C40 52 44 52 48 48M26 60C30 64 34 64 38 60M34 60C38 64 42 64 46 60"
            stroke="#51463E"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path d="M10 46C8 68 18 86 28 88C30 70 24 54 10 46Z" fill="#161110" />
          <path d="M62 46C64 68 54 86 44 88C42 70 48 54 62 46Z" fill="#161110" />
          {/* Prominent ear tufts */}
          <path d="M16 26L8 6L26 20Z" fill="#1B1615" />
          <path d="M56 26L64 6L46 20Z" fill="#1B1615" />
          {/* Intense marigold eyes with subtle periodic blink */}
          <g className="animate-owl-blink" style={{ transformOrigin: "36px 34px" }}>
            <circle cx="26" cy="34" r="6.5" fill="#FFCE34" />
            <circle cx="46" cy="34" r="6.5" fill="#FFCE34" />
            <circle cx="26" cy="34" r="3" fill="#1B1615" />
            <circle cx="46" cy="34" r="3" fill="#1B1615" />
          </g>
          <path d="M32 40L40 40L36 50Z" fill="#E95D06" />
          {/* Talons gripping oak branch */}
          <path
            d="M21 86V94M26 86V94M46 86V94M51 86V94"
            stroke="#FFCE34"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        {/* Ground ridge silhouette anchored by distant crypt obelisk & slab */}
        <path
          d="M12 396C96 368 186 376 264 386C348 396 428 364 528 388V420H12V396Z"
          fill="#191514"
        />
        <polygon points="86,382 96,336 106,382" fill="#191514" />
        <rect x="444" y="346" width="22" height="36" rx="9" fill="#191514" />
        <rect x="474" y="358" width="16" height="24" rx="4" fill="#191514" />

        {/* Organic candlelight bokeh dots drifting independently */}
        <circle cx="72" cy="110" r="10" fill="#FFCE34" opacity="0.92" className="animate-firefly" style={{ animationDuration: "5.8s", animationDelay: "-0.7s" }} />
        <circle cx="132" cy="72" r="5.5" fill="#EBB435" opacity="0.85" className="animate-firefly" style={{ animationDuration: "7.2s", animationDelay: "-3.1s" }} />
        <circle cx="96" cy="176" r="7" fill="#FFCE34" opacity="0.85" className="animate-firefly" style={{ animationDuration: "6.4s", animationDelay: "-1.9s" }} />
        <circle cx="424" cy="56" r="7" fill="#FFCE34" opacity="0.92" className="animate-firefly" style={{ animationDuration: "7.8s", animationDelay: "-4.2s" }} />
        <circle cx="476" cy="86" r="5" fill="#EBB435" opacity="0.82" className="animate-firefly" style={{ animationDuration: "5.4s", animationDelay: "-2.4s" }} />
        <circle cx="52" cy="328" r="7.5" fill="#EBB435" opacity="0.86" className="animate-firefly" style={{ animationDuration: "6.9s", animationDelay: "-0.3s" }} />
        <circle cx="116" cy="348" r="4.5" fill="#FFCE34" opacity="0.8" className="animate-firefly" style={{ animationDuration: "8.1s", animationDelay: "-5.0s" }} />
      </svg>
    </div>
  );
}
