using System;
using Eliza.Nova.Common.ApplicationContent.Objects.Images;
using Eliza.Nova.Common.ApplicationContent.Objects.Search;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Eliza.Nova.Common.NovaDataAccess.Images;
using System.Collections.Generic;
using System.IO;
using System.Net;
using System.Net.Http;
using System.ServiceModel;
using System.ServiceModel.Activation;
using System.ServiceModel.Channels;
using System.ServiceModel.Web;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.CloudX.InteractionDesignerUI.Services
{
	[ServiceContract]
	[AspNetCompatibilityRequirements(RequirementsMode = AspNetCompatibilityRequirementsMode.Allowed)]
	public class Images
	{
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped)]
		public Message Exists(string id)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	ImageDataAccess.Exists(id) ? "true" : "false",
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Upload(string dataURI, string filename, int customerID, int color, string description, string[] tags, int width, int height)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<Image>(
				ImageDataAccess.Upload(dataURI, filename, customerID, color, description, tags, width, height,
				false)),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		/// <summary>
		/// Creates an entry in the Image Library from an image that exists at the URL.
		/// Will not create a duplicate. Returns the existing image if it already exists in the library.
		/// </summary>
		/// <param name="imageUrl"></param>
		/// <param name="filename"></param>
		/// <param name="customerID"></param>
		/// <param name="color"></param>
		/// <param name="description"></param>
		/// <param name="tags"></param>
		/// <param name="width"></param>
		/// <param name="height"></param>
		/// <param name="testCall">For debugging, because we don't offer a way to delete test data. Set to true when testing if you don't
		/// care to actually save the data.</param>
		/// <returns></returns>
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest, ResponseFormat=WebMessageFormat.Json)]
		public async Task<Image> CaptureFromURL(string imageUrl, string filename, int customerID, int color, string description, string[] tags, int width, int height,
			bool testCall = false)
		{
			Image result = null;
			HttpClient client = new HttpClient();
			try
			{
				HttpResponseMessage response = await client.GetAsync(imageUrl);

				if (response.StatusCode != HttpStatusCode.OK)
					throw new HttpRequestException();
				byte[] fileContent = await response.Content.ReadAsByteArrayAsync();
				string mimeType = response.Content.Headers.ContentType.MediaType;
				List<Image> images = ImageDataAccess.SearchByFileContent(fileContent, mimeType);
				foreach (Image found in images)
				{
					if (found.CustomerID == customerID)
					{
						result = found;
						break;
					}
				}
				if (result == null)
				{
					string dataURI = ImageDataAccess.FileContentToDataURI(fileContent, mimeType);
					result = ImageDataAccess.Upload(dataURI, filename, customerID, color, description, tags, width, height,
						testCall);
				}
			}
			catch (Exception e)
			{
				result = new Image();
				result.Filename = filename;
				result.Description = "!!ERROR: " + e.Message + " TYPE: " + e.GetType().FullName;
			}
			return result;
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Search(string id, int? customerID, string filename, int? color, string description, string tags, string deprecated, int limit, int skip)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<ImageSearchResult>(ImageDataAccess.Search(id, customerID, filename, color, description, tags == null?null:tags.Split(' '), deprecated, limit, skip)),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);

		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message PickerSearch(int customerID, string matchToAnyText, int? color, int limit, int skip)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<ImageSearchResult>(ImageDataAccess.PickerSearch(customerID, matchToAnyText, color, limit, skip)),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);

		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public Message Get(string id, int customerID)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<Image>(ImageDataAccess.Get(id, customerID)),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest)]
		public void Set(string id, int customerID, string filename, int color, string description, string[] tags, bool deprecated)
		{
			ImageDataAccess.Set(id, customerID, filename, color, description, tags, deprecated);
		}

		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.Wrapped)]
		public Message CheckDuplicates(List<ImageDuplicateCheck> checks)
		{
			return WebOperationContext.Current.CreateTextResponse
			(	BasicSerializer.SerializeToJson<Dictionary<string, ImageDuplicateCheckResult>>(ImageDataAccess.DuplicateCheck(checks), false),
				"application/json; charset=utf-8",
				Encoding.UTF8
			);
		}

		/// <summary>
		/// All images in Emails must be contained in our image library on S3.
		/// If the user has a URL to an image elsewhere, this function can determine if the
		/// same image exists in our library.
		/// It returns a list all customers with that image, along with the image ID.
		/// </summary>
		/// <param name="imageUrl"></param>
		/// <returns>A list of 0 or more Image objects.</returns>
		[OperationContract]
		[WebInvoke(Method="POST", BodyStyle=WebMessageBodyStyle.WrappedRequest, ResponseFormat=WebMessageFormat.Json)]
		public async Task<List<Image>> CheckImageUrlAgainstLibrary(string imageUrl)
		{
			// ReSharper disable once PossibleNullReferenceException
			HttpClient client = new HttpClient();
			try
			{
				HttpResponseMessage response = await client.GetAsync(imageUrl);

				if (response.StatusCode != HttpStatusCode.OK)
					return new List<Image>();
				byte[] fileContent = await response.Content.ReadAsByteArrayAsync();
				string mimeType = response.Content.Headers.ContentType.MediaType;
				List<Image> images = ImageDataAccess.SearchByFileContent(fileContent, mimeType);
				return images;
			}
			catch (HttpRequestException ex)
			{
				return new List<Image>();
			}
		}
	}
}
