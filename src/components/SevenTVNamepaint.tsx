import type { JSX, ParentProps } from "solid-js";

type SevenTVNamepaintProps = ParentProps<{
    /** Fallback text color, shown where the paint's background is transparent. */
    paintColor?: string;
    paintBackground: string;
    paintFilter?: string;
    style?: JSX.CSSProperties;
}>;

/** Draws a name in a 7TV paint. The caller passes the paint. */
export default function SevenTVNamepaint(props: SevenTVNamepaintProps) {
    return (
        <span
            // A paint is what 7TV drew, at night too: see src/lib/theme.
            data-keep-colors=""
            style={{
                "-webkit-text-fill-color": "transparent",
                "background-clip": "text",
                "-webkit-background-clip": "text",
                "background-size": "cover",
                "background-color": "currentColor",
                "background-image": props.paintBackground,
                filter: props.paintFilter,
                color: props.paintColor,
                ...props.style,
            }}
        >
            {props.children}
        </span>
    );
}
