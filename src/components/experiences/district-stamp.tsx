"use client";
import { useId } from "react";
import type {
  StampCountry,
  StampIdentity,
} from "@/features/experiences/stamp-registry";
export function DistrictStamp({
  identity,
  country,
  collected = true,
}: {
  identity: StampIdentity;
  country: StampCountry;
  collected?: boolean;
}) {
  const uid = useId().replaceAll(":", "");
  const top = uid + "-top",
    bottom = uid + "-bottom",
    ink = uid + "-ink";
  const oval = identity.shape === "oval";
  const mountain = "M18 126 92 24 150 94 224 12 298 94 332 54 402 126V300H18Z";
  return (
    <svg
      data-district-stamp={identity.id}
      data-stamp-shape={identity.shape}
      viewBox="0 0 420 320"
      role="img"
      aria-label={`${identity.name} ${identity.shape} stamp${collected ? "" : " — not collected"}`}
      className={`block h-auto w-full ${collected ? "" : "opacity-35"}`}
      style={{ color: identity.color }}
    >
      <defs>
        <path id={top} d="M64 157 C75 12 345 12 356 157" />
        <path id={bottom} d="M68 178 C95 300 325 300 352 178" />
        <filter id={ink} colorInterpolationFilters="sRGB">
          <feColorMatrix
            result="logo-mask"
            type="matrix"
            values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.2126 -0.7152 -0.0722 1 0"
          />
          <feFlood floodColor={identity.color} />
          <feComposite operator="in" in2="logo-mask" />
        </filter>
      </defs>
      <g fill="none" stroke="currentColor" strokeWidth="3">
        {oval ? (
          <>
            <ellipse cx="210" cy="160" rx="195" ry="142" />
            <ellipse cx="210" cy="160" rx="183" ry="130" strokeWidth="1.3" />
          </>
        ) : identity.shape === "mountain" ? (
          <>
            <path d={mountain} />
            <path
              d={mountain}
              transform="translate(210 166) scale(.94) translate(-210 -166)"
              strokeWidth="1.3"
            />
          </>
        ) : (
          <>
            <rect x="18" y="38" width="384" height="244" rx="13" />
            <rect
              x="29"
              y="49"
              width="362"
              height="222"
              rx="8"
              strokeWidth="1.3"
            />
          </>
        )}
        <path
          d={
            oval
              ? "M53 155l8-8 8 8-8 8ZM351 155l8-8 8 8-8 8Z"
              : "M47 151l7-7 7 7-7 7ZM359 151l7-7 7 7-7 7Z"
          }
          strokeWidth="1.4"
        />
        <path
          d={
            identity.shape === "mountain"
              ? "M90 251h42m156 0h42"
              : "M90 233h42m156 0h42"
          }
          strokeWidth="1"
        />
      </g>
      <g
        fill="currentColor"
        fontFamily="var(--font-jakarta),sans-serif"
        textAnchor="middle"
        fontWeight="600"
      >
        <text fontSize="18" letterSpacing="2">
          {oval ? (
            <textPath href={`#${top}`} startOffset="50%">
              {country.topLabel}
            </textPath>
          ) : (
            <tspan x="210" y={identity.shape === "mountain" ? 143 : 91}>
              {country.topLabel}
            </tspan>
          )}
        </text>
        <image
          href={country.brand.logo}
          x="126"
          y={identity.shape === "mountain" ? 159 : oval ? 103 : 111}
          width="168"
          height={(168 * country.brand.height) / country.brand.width}
          preserveAspectRatio="xMidYMid meet"
          filter={`url(#${ink})`}
        />
        <text
          x="210"
          y={identity.shape === "mountain" ? 238 : 208}
          fontSize={identity.name.length > 12 ? 18 : 22}
          letterSpacing="1.1"
        >
          {identity.name.toUpperCase()}
        </text>
        <text fontSize="15" letterSpacing="2">
          {oval ? (
            <textPath href={`#${bottom}`} startOffset="50%">
              {country.bottomLabel}
            </textPath>
          ) : (
            <tspan x="210" y={identity.shape === "mountain" ? 275 : 252}>
              {country.bottomLabel}
            </tspan>
          )}
        </text>
      </g>
    </svg>
  );
}
