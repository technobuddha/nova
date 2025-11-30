using System;
using System.Collections.Generic;
using System.Configuration;
using System.Linq;
using System.Web;

namespace Eliza.CloudX.InteractionDesignerUI
{
	public class InteractionDesigner : IHttpHandler
	{
		public void ProcessRequest(HttpContext context)
		{
			context.Response.ContentType	= "text/html";
		}

		public bool IsReusable
		{
			get
			{
				return false;
			}
		}
	}
}