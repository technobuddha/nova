using Eliza.CustomerDoc;
using System;
using System.Web;

namespace Eliza.CloudX.InteractionDesignerUI
{
    /// <summary>
    /// Summary description for CustomerDocHandler
    /// </summary>
    public class CustomerDocHandler : IHttpHandler
    {
        /// <summary>
        /// process a request to generate a customer document
        /// </summary>
        /// <param name="context"></param>
        public void ProcessRequest(HttpContext context)
        {
            CustomerDocGenerator.Generate(context, Convert.ToInt32(context.Request.QueryString["appId"]), Convert.ToInt32(context.Request.QueryString["versionId"]));
        }

        /// <summary>
        /// IsReusable
        /// </summary>
        public bool IsReusable
        {
            get
            {
                return false;
            }
        }
    }
}