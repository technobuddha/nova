using System.Collections.Generic;
using System.IO;
using System.Web;

namespace Eliza.CustomerDoc
{
    /// <summary>
    /// Interface for a customer document factory
    /// </summary>
    public interface ICustomerDocumentFactory
    {
        /// <summary>
        /// Sets application info such as name, description etc
        /// </summary>
        /// <param name="applicationValues">application name value pairs to be used by document generator</param>
        void SetApplicationInfo(IDictionary<string, string> applicationValues);
        
        /// <summary>
        /// Appends content in the form of paragraphs to the content be accumulated by the documetn generator
        /// </summary>
        /// <param name="paragraphs">list of paragraphs to append to the content being assembled </param>
        void AppendContent(CustomerDocParagraphs paragraphs);

        /// <summary>
        /// Appends language identifier to document
        /// </summary>
        /// <param name="languageIdentifier">language identifier</param>
        void AppendLanguageName(string languageIdentifier);

        /// <summary>
        /// Appends module name to document
        /// </summary>
        /// <param name="moduleName">name of module</param>
        /// <param name="language">language</param>
        void AppendModuleName(string moduleName, string language);

        /// <summary>
        /// Inserts a page break
        /// </summary>
        void BreakPage();

        /// <summary>
        /// Outputs a customer document using the specified httpContext
        /// </summary>
        /// <param name="httpContext">httpContext</param>
        void Output(HttpContext httpContext, int versionNumber);

        void AddModuleBookmarkReference(string name);

        void CompareAndMerge(HttpContext httpContext, int versionNumber, CustomerDocSource newerCustomerDocSource);

        byte[] GetCustomerDocument();
    }
}
