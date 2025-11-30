using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;
using System;
using System.Collections.Generic;

namespace Eliza.CustomerDoc
{
    /// <summary>
    /// Factory for customer document styles for a Docx (Word) document
    /// </summary>
    public static class DocxStyleFactory
    {
        public static string Heading1ParagraphStyle = "Heading1";
        public static string Arial8ParagraphStyle = "Arial8";
        public static string Arial10ParagraphStyle = "Arial10";
        public static string Arial12ParagraphStyle = "Arial12";
        public static string Arial14BoldParagraphStyle = "Arial14Bold";
        public static string Arial1ParagraphStyle = "Arial1";
        public static string BulletParagraphStyle = "Bullet";

        public static string ConditionStyleParagraphStyle = "Condition";
        
        public static string DefaultRunStyle = "Default";
        public static string NoteRunStyle = "Note";
        public static string VariableRunStyle = "Variable";
        public static string QuestionLabelRunStyle = "QuestionLabel";
        public static string PMLabelRunStyle = "PMLabelRunStyle";
        public static string CommandBold = "CommandBold";
        public static string ConditionVariableRunStyle = "ConditionVariableRunStyle";
        public static string TargetLabelRunStyle = "TargetLabel";
        public static string TargetLabelNoSpellCheckRunStyle = "TargetLabelNoSpellCheck";
        public static string TargetNoSpellCheckRunStyle = "TargetNoSpellCheck";
        public static string TargetRunStyle = "Target";
        public static string LanguageRunStyle = "Language";
        public static string FillerRunStyle = "Filler";
        public static string ExitModuleRunStyle = "ExitModuleRunStyle";
        public static string ConditionRunStyle = "ConditionRunStyle";
        public static string NoteTextRunStyle = "NoteTextRunStyle";
        public static string EndCallModuleRunStyle = "EndCallModuleRunStyle";
        public static string TransferRunStyle = "TransferRunStyle";
        public static string SmallFillerRunStyle = "SmallFillerRunStyle";
        public static string ConditionBulletsRunStyle = "ConditionBulletsRunStyle";
        public static string GoToNoSpellCheckRunStyle = "GoToNoSpellCheckRunStyle";


        public static Dictionary<string, RunPropertiesInfo> RunStyles = new Dictionary<string, RunPropertiesInfo>();

        /// <summary>
        /// Creates paragraph styles for customer document and inserts them into the document
        /// </summary>
        /// <param name="document">document</param>
        public static void CreateParagraphStyles(WordprocessingDocument document)
        {
            StyleDefinitionsPart styleDefinitionsPart;

            styleDefinitionsPart = document.MainDocumentPart.AddNewPart<StyleDefinitionsPart>();
            Styles rootStyles = new Styles();
            rootStyles.Save(styleDefinitionsPart);

            Styles styles = styleDefinitionsPart.Styles;

            Style heading1 = CreateParagraphStyle(Heading1ParagraphStyle);
            heading1.Append(CreateStyleRunProperties("Arial", "16", "Black", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, false));
            styles.Append(heading1);


            Style arial8 = CreateParagraphStyle(Arial8ParagraphStyle);
            arial8.Append(CreateStyleRunProperties("Arial", "16", "Black", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, false));
            styles.Append(arial8);

            Style arial10 = CreateParagraphStyle(Arial10ParagraphStyle);
            arial10.Append(CreateStyleRunProperties("Arial", "20", "Black", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, false));
            styles.Append(arial10);

            Style arial12 = CreateParagraphStyle(Arial12ParagraphStyle);
            arial12.Append(CreateStyleRunProperties("Arial", "24", "Black", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, false));
            styles.Append(arial12);

            Style arial14Bold = CreateParagraphStyle(Arial14BoldParagraphStyle);
            arial14Bold.Append(CreateStyleRunProperties("Arial", "28", "Black", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, true, false, false, false));
            styles.Append(arial14Bold);

            Style arial1 = CreateParagraphStyle(Arial1ParagraphStyle);
            arial1.Append(CreateStyleRunProperties("Arial", "2", "Black", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, false));
            styles.Append(arial1);

            Style bulletParagraphStyle = CreateParagraphStyle(BulletParagraphStyle);
            bulletParagraphStyle.Append(CreateStyleRunProperties("Calibri", "21", "4CAEE3", ThemeColorValues.Accent1, "125", String.Empty, HighlightColorValues.None, false, false, false, false));
            styles.Append(bulletParagraphStyle);

        }

        /// <summary>
        /// Creates a paragraph style with the specified name
        /// </summary>
        /// <param name="styleName">name of style</param>
        /// <returns></returns>
        public static Style CreateParagraphStyle(string styleName)
        {
            Style style = new Style()
            {
                Type = StyleValues.Paragraph,
                StyleId = styleName,
                CustomStyle = true
            };
            StyleName styleName1 = new StyleName() { Val = styleName };
            BasedOn basedOn1 = new BasedOn() { Val = "Normal" };

            NextParagraphStyle nextParagraphStyle1 = new NextParagraphStyle() { Val = "Normal" };
            style.Append(styleName1);
            style.Append(basedOn1);
            style.Append(nextParagraphStyle1);

            return style;
        }

        /// <summary>
        /// Creates StyleRunProperties from the specified values
        /// </summary>
        /// <param name="fontName">font name</param>
        /// <param name="fontSize">font size</param>
        /// <param name="color">text color</param>
        /// <param name="shading">text shading</param>
        /// <param name="highlight">text background color</param>
        /// <param name="bold">bold if true</param>
        /// <param name="italic">italic if true</param>
        /// <param name="underline">underline if true</param>
        /// <returns></returns>
        public static StyleRunProperties CreateStyleRunProperties(String fontName, String fontSize, String color, ThemeColorValues themeColor, String themeShade, String shading, HighlightColorValues highlight, bool bold, bool italic, bool underline, bool noProof)
        {
            StyleRunProperties styleRunProperties = new StyleRunProperties();

            RunFonts font = new RunFonts() { Ascii = fontName };
            styleRunProperties.Append(font);

            FontSize fs = new FontSize() { Val = fontSize };
            styleRunProperties.Append(fs);

            if (color != String.Empty)
            {
                Color color1 = new Color() { Val = color };
                if (themeColor != ThemeColorValues.None)
                    color1.ThemeColor = themeColor;

                if (themeShade != String.Empty)
                    color1.ThemeShade = themeShade;

                styleRunProperties.Append(color1);
            }

            if (shading != String.Empty)
            {
                Shading shade1 = new Shading() { Color = shading };
                styleRunProperties.Append(shade1);
            }

            if (highlight != HighlightColorValues.None)
            {
                Highlight highlight1 = new Highlight() { Val = highlight };
                styleRunProperties.Append(highlight1);
            }


            if (bold != false)
            {
                Bold bold1 = new Bold();
                styleRunProperties.Append(bold1);
            }

            if (italic != false)
            {
                Italic italic1 = new Italic();
                styleRunProperties.Append(italic1);
            }

            if (underline != false)
            {
                Underline underline1 = new Underline();
                underline1.Val = UnderlineValues.Single;
                styleRunProperties.Append(underline1);
            }

            if (noProof == true)
            {
                NoProof noProof1 = new NoProof();
                noProof1.Val = true;
                styleRunProperties.Append(noProof1);
            }
            return styleRunProperties;
        }


        /// <summary>
        /// Creates run styles
        /// </summary>
        public static void CreateRunStyles()
        {
            if (RunStyles.Count == 0)
            {
                RunStyles.Add(DefaultRunStyle, new RunPropertiesInfo(DefaultRunStyle, "Arial", "20", "Black", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, false));
                RunStyles.Add(NoteRunStyle, new RunPropertiesInfo(NoteRunStyle, "Latha", "20", "Gray", ThemeColorValues.Background1, "80", String.Empty, HighlightColorValues.None, true, false, false, false));
                RunStyles.Add(NoteTextRunStyle, new RunPropertiesInfo(NoteTextRunStyle, "Latha", "24", "Gray", ThemeColorValues.Background1, "80", String.Empty, HighlightColorValues.None, true, false, false, false));
                RunStyles.Add(QuestionLabelRunStyle, new RunPropertiesInfo(QuestionLabelRunStyle, "Latha", "20", "DarkRed", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, true));
                RunStyles.Add(PMLabelRunStyle, new RunPropertiesInfo(PMLabelRunStyle, "Latha", "20", "Black", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, true));
                RunStyles.Add(VariableRunStyle, new RunPropertiesInfo(VariableRunStyle, "Arial", "20", "Black", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, true, true, true));
                RunStyles.Add(ExitModuleRunStyle, new RunPropertiesInfo(ExitModuleRunStyle, "Latha", "20", "DarkOrange", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, true, false, true));
                RunStyles.Add(CommandBold, new RunPropertiesInfo(CommandBold, "Latha", "20", "Gray", ThemeColorValues.Background1, "80", String.Empty, HighlightColorValues.None, true, true, false, false));
                RunStyles.Add(ConditionVariableRunStyle, new RunPropertiesInfo(ConditionVariableRunStyle, "Latha", "20", "DarkCyan", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, true));
                RunStyles.Add(TargetLabelRunStyle, new RunPropertiesInfo(TargetLabelRunStyle, "Arial", "24", "DarkOrange", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, true, false, false, false));
                RunStyles.Add(TargetLabelNoSpellCheckRunStyle, new RunPropertiesInfo(TargetLabelNoSpellCheckRunStyle, "Arial", "24", "DarkOrange", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, true, false, false, true));
                RunStyles.Add(TargetRunStyle, new RunPropertiesInfo(TargetRunStyle, "Latha", "24", "Black", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, false));
                RunStyles.Add(TargetNoSpellCheckRunStyle, new RunPropertiesInfo(TargetNoSpellCheckRunStyle, "Latha", "24", "Black", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, true));
                RunStyles.Add(LanguageRunStyle, new RunPropertiesInfo(LanguageRunStyle, "Latha", "20", "SlateBlue", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, true));
                RunStyles.Add(FillerRunStyle, new RunPropertiesInfo(FillerRunStyle, "Latha", "16", "Black", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, false));
                RunStyles.Add(ConditionRunStyle, new RunPropertiesInfo(ConditionRunStyle, "Latha", "20", "4CAEE3", ThemeColorValues.Accent1, "125", String.Empty, HighlightColorValues.None, false, false, false, true));
                RunStyles.Add(EndCallModuleRunStyle, new RunPropertiesInfo(EndCallModuleRunStyle, "Latha", "20", "Red", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, true, false, false));
                RunStyles.Add(TransferRunStyle, new RunPropertiesInfo(TransferRunStyle, "Latha", "20", "DarkOrange", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, true, false, false));
                RunStyles.Add(SmallFillerRunStyle, new RunPropertiesInfo(SmallFillerRunStyle, "Arial", "2", "Black", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, false, false, false, false));
                RunStyles.Add(ConditionBulletsRunStyle, new RunPropertiesInfo(ConditionBulletsRunStyle, "Calibri", "21", "4CAEE3", ThemeColorValues.Accent1, "125", String.Empty, HighlightColorValues.None, false, false, false, true));
                RunStyles.Add(GoToNoSpellCheckRunStyle, new RunPropertiesInfo(GoToNoSpellCheckRunStyle, "Arial", "20", "Gray", ThemeColorValues.None, String.Empty, String.Empty, HighlightColorValues.None, true, false, false, true));
                
            }
        }

        /// <summary>
        /// Returns the run style with the specified name
        /// </summary>
        /// <param name="styleName"></param>
        /// <returns></returns>
        public static RunProperties CreateRunStyle(string styleName)
        {
            return CreateRunProperties(RunStyles[styleName].FontName, RunStyles[styleName].FontSize, RunStyles[styleName].Color, RunStyles[styleName].ThemeColor, RunStyles[styleName].ThemeShade, RunStyles[styleName].Shading, RunStyles[styleName].Highlight, RunStyles[styleName].Bold, RunStyles[styleName].Italic, RunStyles[styleName].Underline, RunStyles[styleName].NoProof);
        }
        
        /// <summary>
           /// Creates RunProperties from the specified values
           /// </summary>
           /// <param name="fontName">font name</param>
           /// <param name="fontSize">font size</param>
           /// <param name="color">text color</param>
           /// <param name="shading">text shading</param>
           /// <param name="highlight">text background color</param>
           /// <param name="bold">bold if true</param>
           /// <param name="italic">italic if true</param>
           /// <param name="underline">underline if true</param>
           /// <returns></returns>
        public static RunProperties CreateRunProperties(String fontName, String fontSize, String color, ThemeColorValues themeColor, String themeShade, String shading, HighlightColorValues highlight, bool bold, bool italic, bool underline, bool noProof)
        {
            RunProperties runProperties = new RunProperties();

            RunFonts font = new RunFonts() { Ascii = fontName };
            runProperties.Append(font);

            FontSize fs = new FontSize() { Val = fontSize };
            runProperties.Append(fs);

            if (color != String.Empty)
            {
                Color color1 = new Color() { Val = color };
                if ( themeColor != ThemeColorValues.None)
                    color1.ThemeColor = themeColor;

                if ( themeShade != String.Empty )
                    color1.ThemeShade = themeShade;

                runProperties.Append(color1);
            }

            if (shading != String.Empty)
            {
                Shading shade1 = new Shading() { Color = shading };
                runProperties.Append(shade1);
            }

            if (highlight != HighlightColorValues.None)
            {
                Highlight highlight1 = new Highlight() { Val = highlight };
                runProperties.Append(highlight1);
            }


            if (bold != false)
            {
                Bold bold1 = new Bold();
                runProperties.Append(bold1);
            }

            if (italic != false)
            {
                Italic italic1 = new Italic();
                runProperties.Append(italic1);
            }

            if (underline != false)
            {
                Underline underline1 = new Underline();
                underline1.Val = UnderlineValues.Single;
                runProperties.Append(underline1);
            }

            if (noProof == true)
            {
                NoProof noProof1 = new NoProof();
                noProof1.Val = true;
                runProperties.Append(noProof1);
            }
            return runProperties;
        }
    }
}
