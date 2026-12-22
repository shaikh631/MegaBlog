function Logo({ width = "140px", markOnly = false }) {
    return (
        <svg
            viewBox={markOnly ? "0 0 40 40" : "0 0 136 40"}
            style={{ width, height: "auto" }}
            role="img"
            aria-label="Vynzo"
        >
            <circle cx="20" cy="20" r="20" fill="#000" />
            {/* calligraphic V: one thick stroke, one fine stroke */}
            <path d="M9 11C13 11 15 13 16.5 18L21 31C23 22 26 14 32 10C28 17 25 25 22 32H19L12.5 16C11.5 13.5 10.5 12 9 11Z" fill="#fff" />
            <circle cx="30.5" cy="24" r="1.8" fill="#fff" />
            {!markOnly && (
                <text x="50" y="29" fill="#000" fontSize="29" fontStyle="italic" fontFamily="'Didot', 'Bodoni 72', Georgia, serif" textLength="80" lengthAdjust="spacingAndGlyphs">
                    vynzo
                </text>
            )}
        </svg>
    );
}

export default Logo;
