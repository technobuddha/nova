using DocumentFormat.OpenXml.Packaging;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Web;
using System.Text.RegularExpressions;

namespace Eliza.CustomerDoc.Email
{
    public class HtmlCustomerDocumentFactory : ICustomerDocumentFactory
    {
        private const string ContentType = "text/html";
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
        public HtmlCustomerDocumentFactory()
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

        /// <summary>
        /// Outputs a customer document using httpContext
        /// </summary>
        /// <param name="httpContext">httpContext</param>
        public void Output(HttpContext httpContext, int versionNumber)
        {
            using (MemoryStream memStream = new MemoryStream())
            {
                using (StreamWriter sw = new StreamWriter(memStream, System.Text.Encoding.UTF8))
                {
                    if (Content.Count > 0)
                    {
                        foreach (CustomerDocParagraph paragraph in Content)
                        {
                            foreach (CustomerDocRun run in paragraph.Runs)
                                sw.Write(run.Text);
                        }
                    }
                    sw.Flush();
                    StringBuilder sbName = new StringBuilder();
                    sbName.Append(Filename);
                    sbName.Append(ApplicationValues["OutreachName"]);
                    if (versionNumber > 0)
                    {
                        sbName.Append("_Ver_");
                        sbName.Append(versionNumber.ToString());
                    }
                    sbName.Append(".html");

                    httpContext.Response.ContentType = ContentType;
                    httpContext.Response.AppendHeader(ContentDisposition, sbName.ToString());
                    memStream.Position = 0;
                    memStream.CopyTo(httpContext.Response.OutputStream);
                    httpContext.Response.Flush();
                    httpContext.Response.End();
                }
            }
            ApplicationValues.Clear();
        }
        public void OutputWordDocument(WordprocessingDocument wordDocument, bool createCoverPage = true)
        {     
        }

        public byte[] GetCustomerDocument()
        {

            string s = "<html><head><style>ins {background-color: #cfc;text-decoration: none;} del {color: #999;background-color:#FEC8C8;}</style></head><body>" + ((Content.Count > 0) ? Content[0].Runs[0].Text : String.Empty) + "</body></html>";
            Regex regex = new Regex("(<img[^>]*)>");
            s = regex.Replace(s, "$1/>");
            return Encoding.UTF8.GetBytes(s);
        }

        public void CompareAndMerge(HttpContext httpContext, int originalVersionNumber, CustomerDocSource newerCustomerDocSource)
        {
            using (MemoryStream mem = new MemoryStream())
            {
                // create customer doc of older content
                byte[] olderContent = GetCustomerDocument();

                // create customer doc of newer content
                byte[] newerContent = newerCustomerDocSource.GetCustomerDocument();

                HtmlDiff.HtmlDiff diffedFiles = new HtmlDiff.HtmlDiff(System.Text.Encoding.UTF8.GetString(olderContent), System.Text.Encoding.UTF8.GetString(newerContent));
                string diffedText = diffedFiles.Build();
                using (StreamWriter sw = new StreamWriter(mem, Encoding.UTF8))
                {
                    sw.Write(diffedText);
                    sw.Flush();//otherwise you are risking empty stream
                    mem.Seek(0, SeekOrigin.Begin);

                    StringBuilder sb = new StringBuilder();
                    sb.Append(Filename);
                    sb.Append(ApplicationValues["OutreachName"]);
                    sb.Append("_Compare_Ver_");
                    sb.Append(originalVersionNumber);
                    sb.Append("_to_Ver_");
                    sb.Append(newerCustomerDocSource.VersionNumber);
                    sb.Append(".html");

                    httpContext.Response.ContentType = ContentType;
                    httpContext.Response.AppendHeader(ContentDisposition, sb.ToString());
                    mem.Position = 0;
                    mem.CopyTo(httpContext.Response.OutputStream);

                   
                    ApplicationValues.Clear();

                    httpContext.Response.Flush();
                    httpContext.Response.End();
                }
        }
        }
    }
}
