namespace NetAi.LetterLoom.Web.Models;

/// <summary>Ein Bild der <c>ScreenshotGallery</c>. Texte sind bereits übersetzt, <see cref="Src" /> ist relativ zur Base.</summary>
public sealed record Screenshot(string Src, string Alt, string Title, string Text);
