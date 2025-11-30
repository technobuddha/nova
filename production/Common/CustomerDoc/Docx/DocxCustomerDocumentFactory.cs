using DocumentFormat.OpenXml;
using DocumentFormat.OpenXml.Packaging;
using DocumentFormat.OpenXml.Wordprocessing;
using OpenXmlPowerTools;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using System;
using System.Collections;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.IO;
using System.Linq;
using System.Text;
using System.Web;
using A = DocumentFormat.OpenXml.Drawing;
using DW = DocumentFormat.OpenXml.Drawing.Wordprocessing;
using PIC = DocumentFormat.OpenXml.Drawing.Pictures;

namespace Eliza.CustomerDoc
{
    public class DocxCustomerDocumentFactory : ICustomerDocumentFactory
    {
        private const string ContentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        private const string ContentDisposition = "Content-Disposition";
        private const string Filename = "attachment;filename=";
        private const int IndexWidth = 576;
        private IDictionary<string, string> ApplicationValues = null;
        private CustomerDocParagraphs Content = new CustomerDocParagraphs();
        private int NextBookmarkId = 0;

        private Dictionary<string, int> ModuleBookmarkNames = new Dictionary<string, int>();

        /// <summary>
        /// Implementation of ICustomerDocumentFactory for a Docx document
        /// </summary>
        public DocxCustomerDocumentFactory()
        {
        }

        /// <summary>
        /// Sets application info such as name, description etc
        /// </summary>
        /// <param name="applicationValues">application name value pairs to be used by document generator</param>
        public void SetApplicationInfo(IDictionary<string, string> applicationValues)
        {
            ApplicationValues = applicationValues;
        }

        /// <summary>
        /// Append content in the form of paragraphs
        /// </summary>
        /// <param name="paragraphs"></param>
        public void AppendContent(CustomerDocParagraphs paragraphs)
        {
            Content.AddRange(paragraphs);
        }

        /// <summary>
        /// Inserts a page broek
        /// </summary>
        public void BreakPage()
        {
            CustomerDocParagraphs paragraphs = new CustomerDocParagraphs();
            CustomerDocParagraph paragraph = new CustomerDocParagraph(0, new CustomerDocRun(DocxStyleFactory.DefaultRunStyle, String.Empty), String.Empty, false, false, false, false, 0, 80, true);
            paragraphs.Add(paragraph);
            Content.AddRange(paragraphs);
        }

        /// <summary>
        /// Appends language identifier to document
        /// </summary>
        /// <param name="languageIdentifier">language identifier</param>
        public void AppendLanguageName(string languageIdentifier)
        {
            CustomerDocParagraphs paragraphs = new CustomerDocParagraphs();
            paragraphs.Add(new CustomerDocParagraph(0, new CustomerDocRun(DocxStyleFactory.LanguageRunStyle, "Language: " + languageIdentifier), String.Empty));
            Content.AddRange(paragraphs);
        }

        public void AddModuleBookmarkReference(string name)
        {
            if (ModuleBookmarkNames.ContainsKey(name) == false)
                ModuleBookmarkNames.Add(name, NextBookmarkId++);
        }

        /// <summary>
        /// Appends module name to document
        /// </summary>
        /// <param name="moduleName">name of module</param>
        public void AppendModuleName(string moduleName, string language)
        {
            CustomerDocParagraphs paragraphs = new CustomerDocParagraphs();
            paragraphs.Add(new CustomerDocParagraph(0, new CustomerDocRun(DocxStyleFactory.DefaultRunStyle, String.Empty), String.Empty));

            char[] trimChars = { '[', ']' };
            string moduleNameTrimmed = moduleName.Trim(trimChars);

            StringBuilder sb = new StringBuilder();
            sb.Append(" (");
            sb.Append(language);
            sb.Append(")");
            if (moduleNameTrimmed.EndsWith(sb.ToString()))
                moduleNameTrimmed = moduleNameTrimmed.Substring(0, moduleNameTrimmed.Count() - sb.ToString().Count());


            CustomerDocParagraph paragraph = new CustomerDocParagraph(0, new CustomerDocRun(DocxStyleFactory.TargetLabelRunStyle, moduleNameTrimmed), String.Empty, false, true, false, false, 0, 80);

            paragraph.Runs.Add(new CustomerDocRun(DocxStyleFactory.TargetLabelNoSpellCheckRunStyle, sb.ToString()));
            paragraphs.Add(paragraph);

            ModuleBookmarkNames.Add(paragraph.GetParagraphText(), NextBookmarkId++);
            Content.AddRange(paragraphs);
        }

        public void OutputWordDocument(WordprocessingDocument wordDocument, bool createCoverPage = true)
        {
            // Add a main document part. 
            MainDocumentPart mainPart = wordDocument.AddMainDocumentPart();

            new Document(new Body()).Save(mainPart);

            Body body = mainPart.Document.Body;
            NumberingDefinitionsPart numberingPart = mainPart.AddNewPart<NumberingDefinitionsPart>("bulletParagraph");

            Numbering element =
              new Numbering(
                new AbstractNum(
                  new Level(new NumberingFormat() { Val = NumberFormatValues.Bullet }, new LevelText() { Val = "\u2022" })
                  {
                      LevelIndex = 0,
                      LevelSuffix = new LevelSuffix { Val = LevelSuffixValues.Space }
                  }
                )
                { AbstractNumberId = 1 },
                new NumberingInstance(
                  new AbstractNumId() { Val = 1 }
                )
                { NumberID = 1 });

            element.Save(numberingPart);

            DocxStyleFactory.CreateParagraphStyles(wordDocument);
            DocxStyleFactory.CreateRunStyles();
            CreateFooter(wordDocument);

            if (createCoverPage)
                CreateCoverPage(wordDocument);

            AddIndentedRunsToBody(body, Content);

            mainPart.Document.Save();
            wordDocument.Close();
        }

        /// <summary>
        /// Outputs a customer document using httpContext
        /// </summary>
        /// <param name="httpContext">httpContext</param>
        public void Output(HttpContext httpContext, int versionNumber)
        {
            using (MemoryStream mem = new MemoryStream())
            {
                // Create Document
                using (WordprocessingDocument wordDocument = WordprocessingDocument.Create(mem, WordprocessingDocumentType.Document, true))
                {
                    OutputWordDocument(wordDocument);

                    StringBuilder sbName = new StringBuilder();
                    sbName.Append(Filename);
                    sbName.Append(ApplicationValues["OutreachName"]);
                    if (versionNumber > 0)
                    {
                        sbName.Append("_Ver_");
                        sbName.Append(versionNumber.ToString());
                    }
                    sbName.Append(".docx");

                    httpContext.Response.ContentType = ContentType;
                    httpContext.Response.AppendHeader(ContentDisposition, sbName.ToString());
                    mem.Position = 0;
                    mem.CopyTo(httpContext.Response.OutputStream);
                    httpContext.Response.Flush();
                    httpContext.Response.End();
                }

            }
            ApplicationValues.Clear();
        }

        public byte[] GetCustomerDocument()
        {
            byte[] bytes = null;
            using (MemoryStream mem = new MemoryStream())
            {
                using (WordprocessingDocument sourceWordDocument = WordprocessingDocument.Create(mem, WordprocessingDocumentType.Document, true))
                {
                    OutputWordDocument(sourceWordDocument, false);
                    mem.Position = 0;
                    int numToRead = (int)mem.Length;
                    bytes = new byte[numToRead];
                    int numRead = 0;
                    while (numToRead > 0)
                    {
                        int byteCount = mem.Read(bytes, numRead, numToRead);
                        if (byteCount == 0)
                            break;
                        numToRead -= byteCount;
                        numRead += byteCount;
                    }
                }
            }
            return bytes;
        }

        public void CompareAndMerge(HttpContext httpContext, int originalVersionNumber, CustomerDocSource newerCustomerDocSource)
        {
            using (MemoryStream mem = new MemoryStream())
            {
                //  WmlComparerSettings settings = new WmlComparerSettings();

                // create customer doc of older content
                byte[] olderContent = GetCustomerDocument();
                string olderDoc = Path.Combine(Path.GetTempPath(), Path.GetRandomFileName() + ".docx");
                WmlDocument openXmlPowerToolsDocument = new WmlDocument(ApplicationValues["OutreachName"] + "Older", olderContent);
                openXmlPowerToolsDocument.SaveAs(olderDoc);

                // create customer doc of newer content
                byte[] newerContent = newerCustomerDocSource.GetCustomerDocument();
                string newerDoc = Path.Combine(Path.GetTempPath(), Path.GetRandomFileName() + ".docx");
                WmlDocument openXmlPowerToolsDocument2 = new WmlDocument(ApplicationValues["OutreachName"] + "Newer", newerContent);
                openXmlPowerToolsDocument2.SaveAs(newerDoc);

                // combined doc
                WmlComparerSettings comparerSettings = new WmlComparerSettings();
                comparerSettings.AuthorForRevisions = newerCustomerDocSource.GetAuthor();
                WmlDocument doc = WmlComparer.Compare(openXmlPowerToolsDocument, openXmlPowerToolsDocument2, comparerSettings);
                List<WmlComparer.WmlComparerRevision> authors = WmlComparer.GetRevisions(doc);


                doc.WriteByteArray(mem);

                WordprocessingDocument finalDocument = WordprocessingDocument.Open(mem, true);

                CreateVersionComparisonCoverPage(finalDocument, originalVersionNumber, newerCustomerDocSource.VersionNumber);
                finalDocument.Close();

                StringBuilder sb = new StringBuilder();
                sb.Append(Filename);
                sb.Append(ApplicationValues["OutreachName"]);
                sb.Append("_Compare_Ver_");
                sb.Append(originalVersionNumber);
                sb.Append("_to_Ver_");
                sb.Append(newerCustomerDocSource.VersionNumber);
                sb.Append(".docx");

                httpContext.Response.ContentType = ContentType;
                httpContext.Response.AppendHeader(ContentDisposition, sb.ToString());
                mem.Position = 0;
                mem.CopyTo(httpContext.Response.OutputStream);

                // clean up
                try
                {
                    File.Delete(olderDoc);
                }
                catch (Exception)
                {
                }
                try
                {
                    File.Delete(newerDoc);
                }
                catch (Exception)
                {
                }
                ApplicationValues.Clear();

                httpContext.Response.Flush();
                httpContext.Response.End();
            }
        }

        private string AddBookmarkStartToParagraph(CustomerDocParagraph paragraph, Paragraph newParagraph)
        {
            string bookmarkId = String.Empty;
            BookmarkStart bookmarkStart = new BookmarkStart();
            string bm = ModuleBookmarkNames[paragraph.GetParagraphText()].ToString();
            if (paragraph.IsModuleReference == true)
                bm += "F";
            bookmarkStart.Name = bm;
            bookmarkStart.Id = bm;
            bookmarkId = bookmarkStart.Id;
            newParagraph.AppendChild(bookmarkStart);

            return bookmarkId;
        }

        private void AddBookmarkEndToParagraph(Paragraph newParagraph, string bookmarkId)
        {
            BookmarkEnd bookmarkEnd = new BookmarkEnd();
            bookmarkEnd.Id = bookmarkId;
            newParagraph.AppendChild(bookmarkEnd);
        }



        private void AddIndentedRunsToBody(Body documentBody, CustomerDocParagraphs docxParagraphs)
        {
            List<Hyperlink> hyperlinks = new List<Hyperlink>();
            foreach (CustomerDocParagraph paragraph in docxParagraphs)
            {
                Paragraph newParagraph = new Paragraph();

                if (paragraph.IsBulletList)
                {
                    NumberingProperties numberingProperties1 = new NumberingProperties();
                    NumberingLevelReference numberingLevelReference1 = new NumberingLevelReference() { Val = 0 };
                    NumberingId numberingId1 = new NumberingId() { Val = 1 };

                    numberingProperties1.Append(numberingLevelReference1);
                    numberingProperties1.Append(numberingId1);
                    newParagraph.Append(numberingProperties1);
                }

                string bookmarkId = String.Empty;
                if (paragraph.IsBookmarked == true)
                    bookmarkId = AddBookmarkStartToParagraph(paragraph, newParagraph);

                Hyperlink hyperlink = null;
                if (paragraph.IsHyperlinked == true)
                {
                    // some items are hyperlinked at paragraph level so the link includes all runs
                    hyperlink = new Hyperlink();

                    if (paragraph.IsModuleReference == true)
                    {
                        if (ModuleBookmarkNames.ContainsKey(paragraph.GetParagraphText()))
                            hyperlink.Anchor = ModuleBookmarkNames[paragraph.GetParagraphText()].ToString();
                    }
                    else
                    {
                        if (ModuleBookmarkNames.ContainsKey(paragraph.ModuleName))
                            hyperlink.Anchor = ModuleBookmarkNames[paragraph.ModuleName].ToString() + "F";
                    }
                    if (hyperlink.Anchor != null)
                    {
                        newParagraph.AppendChild(hyperlink);
                        hyperlinks.Add(hyperlink);
                    }
                }
                int runsProcessed = 0;
                foreach (CustomerDocRun docxRun in paragraph.Runs)
                {
                    Run run = new Run();
                    run.AppendChild(DocxStyleFactory.CreateRunStyle(docxRun.StyleName));

                    Text text = new Text(docxRun.Text);
                    text.Space = SpaceProcessingModeValues.Preserve;
                    run.AppendChild(text);

                    if (paragraph.IsHyperlinked == true)
                    {
                        if (hyperlink.Anchor != null)
                            hyperlink.AppendChild(run); // hyperlinked at paragraph level
                    }
                    else if (docxRun.IsHyperlinked == true)
                    {
                        // individual runs hyperlinked
                        const string separator = " | ";
                        if (docxRun.Text != separator)
                        {
                            if (docxRun.IsHyperlinked == true)
                            {
                                hyperlink = new Hyperlink();
                                if (ModuleBookmarkNames.ContainsKey(docxRun.ModuleName))
                                {
                                    string anchor = ModuleBookmarkNames[docxRun.ModuleName].ToString();

                                    if (runsProcessed == 0)
                                        hyperlink.Anchor = anchor + "F";
                                    else
                                        hyperlink.Anchor = anchor;
                                }
                                else
                                    newParagraph.LastChild.Remove();

                                if (hyperlink.Anchor != null)
                                {
                                    newParagraph.AppendChild(hyperlink);
                                    hyperlink.AppendChild(run);
                                }
                            }
                        }
                    }
                    else
                        newParagraph.AppendChild(run);
                    runsProcessed++;
                }

                if (paragraph.IsBookmarked == true)
                    AddBookmarkEndToParagraph(newParagraph, bookmarkId);

                ParagraphProperties paragraphProperties = new ParagraphProperties();
                Justification centeredHeading = new Justification() { Val = JustificationValues.Left };
                paragraphProperties.Append(centeredHeading);

                SpacingBetweenLines spacing = new SpacingBetweenLines() { LineRule = LineSpacingRuleValues.Auto, Before = paragraph.LineSpacingBefore.ToString(), After = paragraph.LineSpacingAfter.ToString() };
                paragraphProperties.Append(spacing);

                Indentation indentation = new Indentation();
                indentation.Left = (paragraph.IndentIndex * IndexWidth).ToString();
                paragraphProperties.Append(indentation);


                if (paragraph.IsBulletList)
                    paragraphProperties.ParagraphStyleId = new ParagraphStyleId() { Val = DocxStyleFactory.BulletParagraphStyle };

                newParagraph.PrependChild<ParagraphProperties>(paragraphProperties);
                documentBody.Append(newParagraph);

                if (paragraph.InsertPageBreak == true)
                    documentBody.Append(new Paragraph(new Run(new Break() { Type = BreakValues.Page })));
            }
        }

        private Paragraph AddCenteredParagraphToBody(Body documentBody, string styleId, string text, int index = -1)
        {
            Run run = new Run();
            run.AppendChild(new Text(text));

            Paragraph paragraph = new Paragraph(run);

            ParagraphProperties paragraphProperties = new ParagraphProperties();
            Justification centeredHeading = new Justification() { Val = JustificationValues.Center };
            paragraphProperties.Append(centeredHeading);

            SpacingBetweenLines spacing = new SpacingBetweenLines() { LineRule = LineSpacingRuleValues.Auto, Before = "0", After = "0" };
            paragraphProperties.Append(spacing);


            paragraph.PrependChild<ParagraphProperties>(paragraphProperties);
            paragraphProperties.ParagraphStyleId = new ParagraphStyleId() { Val = styleId };

            if (index > -1)
                documentBody.InsertAt(paragraph, index);
            else
                documentBody.Append(paragraph);

            return paragraph;
        }
        private Paragraph AddCenteredParagraphToFooter(Footer documentFooter, string styleId, string text)
        {
            Run run = new Run();
            run.AppendChild(new Text(text));

            Paragraph paragraph = new Paragraph(run);

            ParagraphProperties paragraphProperties = new ParagraphProperties();
            Justification centeredHeading = new Justification() { Val = JustificationValues.Center };
            paragraphProperties.Append(centeredHeading);

            SpacingBetweenLines spacing = new SpacingBetweenLines() { LineRule = LineSpacingRuleValues.Auto, Before = "0", After = "0" };
            paragraphProperties.Append(spacing);


            paragraph.PrependChild<ParagraphProperties>(paragraphProperties);
            paragraphProperties.ParagraphStyleId = new ParagraphStyleId() { Val = styleId };

            documentFooter.Append(paragraph);

            return paragraph;
        }
        private void CreateFooter(WordprocessingDocument wordDocument)
        {
            MainDocumentPart mainPart = wordDocument.MainDocumentPart;

            FooterPart footerPart = mainPart.AddNewPart<FooterPart>();
            Footer footer = new Footer();
            InsertElizaLogoIntoFooter(wordDocument, footerPart, footer, "ElizaLogoSmallBW.png");

            AddCenteredParagraphToFooter(footer, DocxStyleFactory.Arial8ParagraphStyle, ApplicationValues["Footer1"]);
            AddCenteredParagraphToFooter(footer, DocxStyleFactory.Arial8ParagraphStyle, ApplicationValues["Footer2"]);
            AddCenteredParagraphToFooter(footer, DocxStyleFactory.Arial8ParagraphStyle, ApplicationValues["Copyright"]);

            // add page number
            Run run = new Run();
            run.AppendChild(new PageNumber());

            Paragraph paragraph = new Paragraph(run);

            ParagraphProperties paragraphProperties = new ParagraphProperties();
            Justification centeredHeading = new Justification() { Val = JustificationValues.Center };
            paragraphProperties.Append(centeredHeading);

            SpacingBetweenLines spacing = new SpacingBetweenLines() { LineRule = LineSpacingRuleValues.Auto, Before = "0", After = "0" };
            paragraphProperties.Append(spacing);
            paragraph.PrependChild<ParagraphProperties>(paragraphProperties);
            paragraphProperties.ParagraphStyleId = new ParagraphStyleId() { Val = DocxStyleFactory.Arial10ParagraphStyle };

            footer.Append(paragraph);

            footerPart.Footer = footer;
            footerPart.Footer.Save();

            string rId = mainPart.GetIdOfPart(footerPart);

            //create our Footer reference
            FooterReference footerRef = new FooterReference();
            footerRef.Id = rId;

            mainPart.Document.Body.Append(footerRef);


        }

        /// <summary>
        /// Creates a Cover page for customer document
        /// </summary>
        private void CreateCoverPage(WordprocessingDocument wordDocument)
        {
            MainDocumentPart mainPart = wordDocument.MainDocumentPart;
            Body body = mainPart.Document.Body;

            body.Append(new Paragraph());
            body.Append(new Paragraph());
            body.Append(new Paragraph());
            body.Append(new Paragraph());

            InsertElizaLogoIntoDocument(wordDocument, "ElizaLogo.png");

            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial12ParagraphStyle, ApplicationValues["ElizaCompanyName"]);
            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial12ParagraphStyle, ApplicationValues["ElizaAddress1"]);
            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial12ParagraphStyle, ApplicationValues["ElizaAddress2"]);

            body.Append(new Paragraph());
            body.Append(new Paragraph());
            body.Append(new Paragraph());

            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial14BoldParagraphStyle, ApplicationValues["CustomerName"]);
            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial14BoldParagraphStyle, ApplicationValues["OutreachDescription"]);
            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial14BoldParagraphStyle, ApplicationValues["OutreachName"]);

            body.Append(new Paragraph());

            if (ApplicationValues.ContainsKey("VersionNumber"))
            {
                AddCenteredParagraphToBody(body, DocxStyleFactory.Arial12ParagraphStyle, "Version " + ApplicationValues["VersionNumber"]);
                AddCenteredParagraphToBody(body, DocxStyleFactory.Arial10ParagraphStyle, "Version Created: " + ApplicationValues["DateTimeVersionCreated"]);
                body.Append(new Paragraph());
            }
            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial10ParagraphStyle, "Created: " + ApplicationValues["DateTimeCreated"]);
            body.Append(new Paragraph(new Run(new Break() { Type = BreakValues.Page })));

        }

        /// <summary>
        /// Creates a Cover page for customer document
        /// </summary>
        private void CreateVersionComparisonCoverPage(WordprocessingDocument wordDocument, int olderVersionNumber, int newerVersionNumber)
        {
            MainDocumentPart mainPart = wordDocument.MainDocumentPart;
            Body body = mainPart.Document.Body;
            int i = 0;
            body.InsertAt(new Paragraph(), i++);
            body.InsertAt(new Paragraph(), i++);
            body.InsertAt(new Paragraph(), i++);
            body.InsertAt(new Paragraph(), i++);

            InsertElizaLogoIntoDocument(wordDocument, "ElizaLogo.png", i++);

            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial12ParagraphStyle, ApplicationValues["ElizaCompanyName"], i++);
            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial12ParagraphStyle, ApplicationValues["ElizaAddress1"], i++);
            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial12ParagraphStyle, ApplicationValues["ElizaAddress2"], i++);

            body.InsertAt(new Paragraph(), i++);
            body.InsertAt(new Paragraph(), i++);
            body.InsertAt(new Paragraph(), i++);

            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial14BoldParagraphStyle, ApplicationValues["CustomerName"], i++);
            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial14BoldParagraphStyle, ApplicationValues["OutreachDescription"], i++);
            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial14BoldParagraphStyle, ApplicationValues["OutreachName"], i++);

            body.InsertAt(new Paragraph(), i++);

            string newerVersionStr = "current version";
            if (newerVersionNumber > 0)
                newerVersionStr = "version " + newerVersionNumber.ToString();
            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial12ParagraphStyle, "Comparison of version " + olderVersionNumber.ToString() + " to " + newerVersionStr, i++);

            body.InsertAt(new Paragraph(), i++);
            AddCenteredParagraphToBody(body, DocxStyleFactory.Arial10ParagraphStyle, "Created: " + ApplicationValues["DateTimeCreated"], i++);
            body.InsertAt(new Paragraph(new Run(new Break() { Type = BreakValues.Page })), i++);
            mainPart.Document.Save();

        }


        /// <summary>
        /// Inserts the specified image into the document
        /// </summary>
        /// <param name="document">document</param>
        /// <param name="imageFilename">filename of image to insert</param>
        private void InsertElizaLogoIntoDocument(WordprocessingDocument document, String imageFilename, int index = -1)
        {
            MainDocumentPart mainPart = document.MainDocumentPart;
            ImagePart imagePart = mainPart.AddImagePart(ImagePartType.Png);

            using (FileStream stream = new FileStream(HttpContext.Current.Server.MapPath("~/Images/" + imageFilename), FileMode.Open, FileAccess.Read))
            {
                imagePart.FeedData(stream);
            }

            Paragraph paragraph = AddImageToBody(document, mainPart.GetIdOfPart(imagePart), imageFilename, 1828800L, 1270000L);

            if (index > -1)
                document.MainDocumentPart.Document.Body.InsertAt(paragraph, index);
            else
                document.MainDocumentPart.Document.Body.AppendChild(paragraph);
        }

        /// <summary>
        /// Inserts the specified image into the document footer
        /// </summary>
        /// <param name="document">document</param>
        /// <param name="footerPart">footer part of document</param>
        /// <param name="footer">footer</param>
        /// <param name="imageFilename">filename of image to insert</param>
        private void InsertElizaLogoIntoFooter(WordprocessingDocument document, FooterPart footerPart, Footer footer, String imageFilename)
        {
            ImagePart imagePart = footerPart.AddImagePart(ImagePartType.Png);

            using (FileStream stream = new FileStream(HttpContext.Current.Server.MapPath("~/Images/" + imageFilename), FileMode.Open, FileAccess.Read))
            {
                imagePart.FeedData(stream);
            }

            Paragraph paragraph = AddImageToBody(document, footerPart.GetIdOfPart(imagePart), imageFilename, 548640L, 381000L);
            footer.AppendChild(paragraph);
        }

        /// <summary>
        /// Adds a image to a word document
        /// </summary>
        /// <param name="wordDoc">document</param>
        /// <param name="relationshipId">id of part where image is to be added</param>
        /// <param name="filename">filename containing image</param>
        /// <param name="cxExtent">width of image in TWIPs</param>
        /// <param name="cyExtent">height of image in TWIPs</param>
        /// <returns></returns>
        private Paragraph AddImageToBody(WordprocessingDocument wordDoc, string relationshipId, string filename, long cxExtent, long cyExtent)
        {
            // Define the reference of the image.
            var element =
                 new Drawing(
                     new DW.Inline(
                         new DW.Extent() { Cx = cxExtent, Cy = cyExtent },
                         new DW.EffectExtent()
                         {
                             LeftEdge = 0L,
                             TopEdge = 0L,
                             RightEdge = 0L,
                             BottomEdge = 0L
                         },
                         new DW.DocProperties()
                         {
                             Id = (UInt32Value)1U,
                             Name = "Eliza Logo"
                         },
                         new DW.NonVisualGraphicFrameDrawingProperties(
                             new A.GraphicFrameLocks() { NoChangeAspect = true }),
                         new A.Graphic(
                             new A.GraphicData(
                                 new PIC.Picture(
                                     new PIC.NonVisualPictureProperties(
                                         new PIC.NonVisualDrawingProperties()
                                         {
                                             Id = (UInt32Value)0U,
                                             Name = filename
                                         },
                                         new PIC.NonVisualPictureDrawingProperties()),
                                     new PIC.BlipFill(
                                         new A.Blip(
                                             new A.BlipExtensionList(
                                                 new A.BlipExtension()
                                                 {
                                                     Uri =
                                                        "{28A0092B-C50C-407E-A947-70E740481C1C}"
                                                 })
                                         )
                                         {
                                             Embed = relationshipId,
                                             CompressionState =
                                             A.BlipCompressionValues.Print
                                         },
                                         new A.Stretch(
                                             new A.FillRectangle())),
                                     new PIC.ShapeProperties(
                                         new A.Transform2D(
                                             new A.Offset() { X = 0L, Y = 0L },
                                             new A.Extents() { Cx = cxExtent, Cy = cyExtent }),
                                         new A.PresetGeometry(
                                             new A.AdjustValueList()
                                         )
                                         { Preset = A.ShapeTypeValues.Rectangle }))
                             )
                             { Uri = "http://schemas.openxmlformats.org/drawingml/2006/picture" })
                     )
                     {
                         DistanceFromTop = (UInt32Value)0U,
                         DistanceFromBottom = (UInt32Value)0U,
                         DistanceFromLeft = (UInt32Value)0U,
                         DistanceFromRight = (UInt32Value)0U,
                         EditId = "50D07946"
                     });

            // Append the reference to body, the element should be in a Run.
            Run run = new Run(element);
            Paragraph paragraph = new Paragraph(run);

            ParagraphProperties paragraphProperties = new ParagraphProperties();
            Justification centeredHeading = new Justification() { Val = JustificationValues.Center };
            paragraphProperties.Append(centeredHeading);
            paragraph.PrependChild<ParagraphProperties>(paragraphProperties);

            return paragraph;
        }
    }
}
