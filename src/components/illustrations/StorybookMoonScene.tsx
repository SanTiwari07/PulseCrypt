export function StorybookMoonScene({ isScanning = false }: { isScanning?: boolean }) {
  return (
    <div className="relative mx-auto w-full max-w-[460px] select-none">
      <svg
        viewBox="0 0 460 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
        role="img"
        aria-label="Hand-drawn flat Halloween illustration of an owl perched on a gnarled branch before an orange-ringed parchment moon"
      >
        {/* Warm charcoal background seamlessly grounded into page canvas */}
        <rect
          x="0"
          y="0"
          width="460"
          height="360"
          fill="#221E1D"
        />

        {/* Organic burnt harvest orange silhouette cloud derived from template palette */}
        <path
          d="M118 352C88 308 72 260 98 214C122 172 150 172 158 132C166 90 196 58 242 64C282 70 296 96 334 88C374 80 412 108 424 146C435 180 440 192 444 236C446 286 432 328 410 352H118Z"
          fill="#E95D06"
        />

        {/* Soft storybook foreground silhouette ridge + distant crypt spires */}
        <path
          d="M12 356C72 332 138 338 202 346C284 356 358 326 448 348V360H12V356Z"
          fill="#191514"
        />
        <rect x="64" y="322" width="14" height="24" rx="7" fill="#191514" />
        <rect x="402" y="318" width="16" height="28" rx="8" fill="#191514" />

        {/* Concentric warm orange glow rings around moon */}
        <circle
          cx="332"
          cy="232"
          r="102"
          fill="#EE7210"
          opacity="0.72"
          className={isScanning ? "animate-moon-pulse origin-[332px_232px]" : ""}
        />
        <circle cx="332" cy="232" r="84" fill="#F28522" opacity="0.65" />

        {/* Pale bone parchment moon */}
        <circle cx="332" cy="232" r="64" fill="#FEEDCD" />
        {/* Moon surface textures */}
        <path
          d="M312 188C324 196 318 212 302 214C292 215 288 202 296 192C302 186 308 186 312 188Z"
          fill="#F5D9A8"
          opacity="0.65"
        />
        <path
          d="M358 210C374 218 378 242 362 254C348 264 332 250 342 234C348 224 346 212 358 210Z"
          fill="#F5D9A8"
          opacity="0.6"
        />
        <circle cx="322" cy="260" r="11" fill="#F5D9A8" opacity="0.55" />

        {/* Distant bats */}
        <path
          d="M214 118C218 112 224 113 226 117C229 112 236 112 239 118C234 118 231 122 227 124C223 122 219 118 214 118Z"
          fill="#221E1D"
        />
        <path
          d="M294 142C297 137 302 138 304 141C306 137 311 137 314 142C310 142 307 145 304 147C301 145 298 142 294 142Z"
          fill="#221E1D"
        />
        <path
          d="M245 154C247 151 250 151 251 153C253 151 256 151 258 154C255 154 253 156 251 157C249 156 247 154 245 154Z"
          fill="#221E1D"
        />

        {/* Gnarled bare tree branch cutting across the moon */}
        <path
          d="M95 355C130 326 168 292 204 268C236 247 284 234 316 202C342 176 376 160 412 150"
          stroke="#221E1D"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M158 300C148 265 138 232 146 196M144 242C125 224 114 206 108 186M178 286C198 272 212 252 218 232"
          stroke="#221E1D"
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path
          d="M262 240C284 262 324 274 366 286M304 254C312 276 314 294 310 310M352 174C366 158 378 144 388 128"
          stroke="#221E1D"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d="M146 196C152 178 160 166 170 156M146 196C136 180 128 170 120 164M218 232C225 218 232 206 242 198"
          stroke="#221E1D"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        {/* Sentinel Owl perched on branch */}
        <g transform="translate(216, 178)">
          {/* Tail */}
          <path d="M20 68L28 90L36 68Z" fill="#1B1615" />
          {/* Body */}
          <ellipse cx="28" cy="46" rx="22" ry="27" fill="#221E1D" />
          {/* Wing */}
          <path
            d="M8 38C6 56 14 70 22 72C24 58 20 44 8 38Z"
            fill="#191514"
          />
          <path
            d="M48 38C50 56 42 70 34 72C32 58 36 44 48 38Z"
            fill="#191514"
          />
          {/* Ear tufts */}
          <path d="M12 22L8 8L20 18Z" fill="#221E1D" />
          <path d="M44 22L48 8L36 18Z" fill="#221E1D" />
          {/* Owl eyes & beak */}
          <circle cx="20" cy="27" r="5" fill="#FFCE34" />
          <circle cx="36" cy="27" r="5" fill="#FFCE34" />
          <circle cx="20" cy="27" r="2.2" fill="#1B1615" />
          <circle cx="36" cy="27" r="2.2" fill="#1B1615" />
          <path d="M25 32L31 32L28 39Z" fill="#E95D06" />
          {/* Talons gripping branch */}
          <path
            d="M17 69V75M21 69V75M35 69V75M39 69V75"
            stroke="#FFCE34"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>

        {/* Candlelight marigold firefly circles */}
        <circle cx="64" cy="96" r="8" fill="#FFCE34" className="animate-firefly" />
        <circle cx="116" cy="68" r="5" fill="#EBB435" className="animate-firefly" />
        <circle cx="88" cy="146" r="6" fill="#FFCE34" className="animate-firefly" />
        <circle cx="352" cy="54" r="6" fill="#FFCE34" className="animate-firefly" />
        <circle cx="394" cy="76" r="4.5" fill="#EBB435" className="animate-firefly" />
        <circle cx="48" cy="296" r="6" fill="#EBB435" className="animate-firefly" />
        <circle cx="96" cy="312" r="4" fill="#FFCE34" className="animate-firefly" />
      </svg>
    </div>
  );
}
