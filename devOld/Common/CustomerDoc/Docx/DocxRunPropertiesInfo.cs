using DocumentFormat.OpenXml.Wordprocessing;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;

namespace Eliza.CustomerDoc
{
    /// <summary>
    /// Contains info for a run properties
    /// </summary>
    public class RunPropertiesInfo
    {
        /// <summary>
        /// Constructor
        /// </summary>
        /// <param name="name">name</param>
        /// <param name="fontName">font Name</param>
        /// <param name="fontSize">font Size</param>
        /// <param name="color">color</param>
        /// <param name="shading">shading</param>
        /// <param name="highlight">highlight</param>
        /// <param name="bold">bold</param>
        /// <param name="italic">italic</param>
        /// <param name="underline">underline</param>
        public RunPropertiesInfo(String name, String fontName, String fontSize, String color, ThemeColorValues themeColor, String themeShade, String shading, HighlightColorValues highlight, bool bold, bool italic, bool underline, bool noProof)
        {
            Name = name;
            FontName = fontName;
            FontSize = fontSize;
            Color = color;
            ThemeColor = themeColor;
            ThemeShade = themeShade;
            Shading = shading;
            Highlight = highlight;
            Bold = bold;
            Italic = italic;
            Underline = underline;
            NoProof = noProof;
        }

        /// <summary>
        /// Name
        /// </summary>
        public String Name { get; set; }

        /// <summary>
        /// Font name
        /// </summary>
        public String FontName { get; set; }

        /// <summary>
        /// Font size
        /// </summary>
        public String FontSize { get; set; }

        /// <summary>
        /// Color
        /// </summary>
        public String Color { get; set; }

        /// <summary>
        /// Theme Color
        /// </summary>
        public ThemeColorValues ThemeColor { get; set; }

        /// <summary>
        /// Theme shade percentage
        /// </summary>
        public String ThemeShade { get; set; }

        /// <summary>
        /// Shading
        /// </summary>
        public String Shading { get; set; }

        /// <summary>
        /// Highlight
        /// </summary>
        public HighlightColorValues Highlight { get; set; }

        /// <summary>
        /// Bold
        /// </summary>
        public bool Bold { get; set; }

        /// <summary>
        /// Italic
        /// </summary>
        public bool Italic { get; set; }

        /// <summary>
        /// Underline
        /// </summary>
        public bool Underline { get; set; }

        /// <summary>
        /// NoProof
        /// </summary>
        public bool NoProof { get; set; }
    }
}
