import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
    DEFAULT_SETTINGS,
    isMessageShown,
    type OverlaySettings,
    parseSettings,
} from "../../src/lib/overlay/settings";

describe("parseSettings", () => {
    // A link lives on in OBS for good: whatever it does not set, or sets to a value the overlay
    // does not know, keeps the default instead of breaking the overlay.
    it("reads a link, and keeps the default for anything it does not know", () => {
        const customFont = (custom: string) => `custom=${encodeURIComponent(custom)}`;
        const cases: [string, Partial<OverlaySettings>][] = [
            ["", {}],
            ["direct=1&demo=1&foo=bar&SIZE=3&newline=1&show_homies=true", {}],
            [
                "size=3&font=Mono&stroke=2&shadow=0&emotes=2&fade=030",
                { size: 40, font: "mono", stroke: 2, shadow: 0, emotes: 2, fade: 30 },
            ],
            [
                "animate=0&badges=FALSE&bots=0&commands=0&caps=1&nl=1&names=0&homies=true",
                {
                    animate: false,
                    badges: false,
                    bots: false,
                    commands: false,
                    caps: true,
                    newline: true,
                    names: false,
                    homies: true,
                },
            ],
            ["size=1", { size: 20 }],
            ["size=2", { size: 30 }],
            ["size=3&size=2", { size: 40 }],
            ["size=12", { size: 12 }],
            ["size=64", { size: 64 }],
            ["size=11", {}],
            ["size=65", {}],
            ["size=23.5", {}],
            ["size=2e1", {}],
            ["gifs=0&giflinks=true", { gifs: false, giflinks: true }],
            ["gifs=yes&giflinks=2", {}],
            ["links=0", { links: false }],
            ["links=no", {}],
            ["ignore=b_bot&ignore=@A_Bot,,bad-name", { ignore: ["a_bot", "b_bot"] }],
            ["custom=Comic+Sans+MS", { custom: "Comic Sans MS" }],
            ["size=4&emotes=1.5&stroke=-1&shadow=9&font=comic&fade=601", {}],
            ["animate=yes&badges=2&caps=on&fade=1e2&size=%&emotes=%00", {}],
            // A custom font is a name only: anything more could restyle the overlay or load
            // something from elsewhere into the streamer's OBS.
            [customFont('x", serif; background: url(https://elsewhere.example/)'), {}],
            [customFont("x}body{display:none"), {}],
            [customFont("a".repeat(41)), {}],
        ];
        for (const [query, change] of cases) {
            const settings = parseSettings(new URLSearchParams(query));
            assert.deepEqual(settings, { ...DEFAULT_SETTINGS, ...change }, query);
        }
    });
});

describe("isMessageShown", () => {
    const shown = (text: string, query: string) =>
        isMessageShown(
            { login: "someone", text, badgeRefs: [] },
            parseSettings(new URLSearchParams(query)),
        );

    it("hides messages with a link for links=0 only", () => {
        const links = [
            "https://example.com",
            "look:HTTP://example.museum",
            "www.example.museum",
            "follow twitch.tv/someone",
            "discord.gg/abc123",
            "(youtu.be/abc)",
            "cheap viewers on Example.com!",
            "buy at shop.example.co.uk.",
            "example.museum:8080/a",
            "https://media.giphy.com/media/abc/giphy.gif",
        ];
        for (const text of links) {
            assert.equal(shown(text, "links=0"), false, text);
            assert.equal(shown(text, "links=0&giflinks=1"), false, text);
            assert.equal(shown(text, ""), true, text);
            assert.equal(shown(text, "giflinks=1"), true, text);
        }
        const plain = [
            "hello there",
            "[GIF]",
            "wait...what",
            "ok.it works",
            "patch 1.5/2.0 at 10.30",
            "and/or e.g. a.m./p.m.",
            "node.js is fine",
            "example.community",
            "mail me@example.com",
            "https://",
        ];
        for (const text of plain) assert.equal(shown(text, "links=0"), true, text);
    });
});
