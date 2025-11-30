using System.Web.Http;

namespace LitmusCommunications.App_Start
{
	public class WebApiConfig
	{
		public static void Configure(HttpConfiguration config)
		{
			config.MapHttpAttributeRoutes();

			config.Routes.MapHttpRoute(
				 name: "DefaultApi",
				 routeTemplate: "api/{controller}/{id}",
				 defaults: new { id = RouteParameter.Optional }
			);
			config.Routes.MapHttpRoute(
				 name: "OAuthApi",
				 routeTemplate: "litmus/{controller}"
			);
		}
	}
}