using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.ModuleComponents;
using Eliza.Nova.Common.ApplicationContent.Objects.Modules;
using Eliza.Nova.Common.ApplicationContent.Objects.Programs;
using Eliza.CustomerDoc.DocumentComponents;
using System;
using System.Collections.Generic;
using System.Text;
using System.Web;

namespace Eliza.CustomerDoc
{
    // Generates a Customer Document
    public static class CustomerDocGenerator
    {
        /// <summary>
        /// Generates a customer document for the specified application id. It uses the specifed customer document factory to generate the 
        /// appropriate output type and returns the 'attachment' via the passed in httpContext.
        /// </summary>
        /// <param name="httpContext">httpContext that will be used to return the generated file for download</param>
        /// <param name="applicationId">id of application to generate customer document for</param>
        /// <param name="versionNumber">version number of application to generate customer document for. 0 means current version</param>
        public static void Generate(HttpContext httpContext, int applicationId, int versionId )
        {
            CustomerDocSource customerDocSource = CustomerDocSource.CreateCustomerDocSource(httpContext, applicationId, versionId);
            customerDocSource.Output(httpContext);
        }
        /// <summary>
        /// Generates a customer document for the specified application id. It uses the specifed customer document factory to generate the 
        /// appropriate output type and returns the 'attachment' via the passed in httpContext.
        /// </summary>
        /// <param name="httpContext">httpContext that will be used to return the generated file for download</param>
        /// <param name="applicationId">id of application to generate customer document for</param>
        /// <param name="versionNumber">version number of application to generate customer document for. 0 means current version</param>
        public static void Generate(HttpContext httpContext, int applicationId, int olderVersionId, int newerVersionId)
        {
            CustomerDocSource olderCustomerDocSource = CustomerDocSource.CreateCustomerDocSource(httpContext, applicationId, olderVersionId);
            CustomerDocSource newerCustomerDocSource = CustomerDocSource.CreateCustomerDocSource(httpContext, applicationId, newerVersionId);
            olderCustomerDocSource.CompareAndMerge(httpContext, newerCustomerDocSource);
        }
    }
}
