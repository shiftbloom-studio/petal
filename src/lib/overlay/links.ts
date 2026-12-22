// Endings that make a bare "name.ending" a link without a path. Endings that are also everyday
// words ("it", "me", "to", "live") are left out, because chatters often forget the space after a
// full stop. With a path behind them ("t.me/name") they still count.
const ENDINGS =
    "com|net|org|info|biz|xyz|gg|tv|io|dev|app|cc|de|ch|uk|eu|fr|nl|pl|ru|br|jp|cn|se|dk|cz";

const HOST = String.raw`(?<![\p{L}\p{N}@._-])(?:[\p{L}\p{N}-]+\.)+`;

const LINK = new RegExp(
    [
        String.raw`https?:\/\/\S`,
        String.raw`(?<![\p{L}\p{N}@._-])www\.[\p{L}\p{N}]`,
        // twitch.tv, but neither "example.community" nor the start of a longer name.
        String.raw`${HOST}(?:${ENDINGS})(?![\p{L}\p{N}_-]|\.[\p{L}\p{N}])`,
        // youtu.be/abc, example.museum:8080/abc
        String.raw`${HOST}\p{L}{2,}(?::\d+)?\/[^\s/]`,
    ].join("|"),
    "iu",
);

/** Whether a chat message contains a web address, with or without "https://". */
export function hasLink(text: string): boolean {
    return LINK.test(text);
}
