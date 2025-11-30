using System;
using System.Collections.Generic;
using System.Configuration;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
//using Amazon.S3;
using Eliza.CloudX.AmazonWebServices.AwsDataAccess;
using Eliza.Nova.Common.ApplicationContent.Objects.Search;
using Npgsql;
using NpgsqlTypes;
using Eliza.Nova.Common.ApplicationContent.Objects.Images;
using Eliza.Nova.Common.ApplicationContent;

namespace Eliza.Nova.Common.NovaDataAccess.Images
{
	public static class ImageDataAccess
	{
		public static bool Exists(string id)
		{
			bool	result	= false;

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="SELECT 0 FROM images WHERE id = :id", Connection=conn })
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("id",			NpgsqlDbType.Text,			id				));

					result = command.ExecuteScalar() != null;
				}
				conn.Close();
			}

			return result;
		}

		/// <param name="testCall">For debugging, because we don't offer a way to delete test data. Set to true when testing if you don't
		/// care to actually save the data.</param>
		public static Image Upload(string dataURI, string filename, int customerID, int color, string description, string[] tags, int width, int height, bool testCall = false)
		{
			string	hash	= string.Join("", ((new SHA1Managed()).ComputeHash(Encoding.UTF8.GetBytes(dataURI))).Select(x => x.ToString("x2")).ToArray());
			string	ext		= Path.GetExtension(filename).ToLower();
			Match	match	= Regex.Match(dataURI, @"data:(?<type>.+?);base64,(?<data>.+)");
			byte[]	bytes	= Convert.FromBase64String(match.Groups["data"].Value);

			if(tags != null)
				tags = tags.Select(t => t.ToLower()).ToArray();

			if (!testCall)
			{
				using (NpgsqlConnection conn = PostgreSQLClient.Connect())
				{
					using (NpgsqlCommand command = new NpgsqlCommand
					{
						CommandText =
							"INSERT INTO images(id, customerid, extension, filename, color, description, tags, width, height, deprecated) VALUES(:id, :customerid, :ext, :filename, :color, :description, :tags, :width, :height, false)",
						Connection = conn
					})
					{
						command.Parameters.Add(PostgreSQLClient.Parameter("id",				NpgsqlDbType.Text,						hash));
						command.Parameters.Add(PostgreSQLClient.Parameter("customerid",		NpgsqlDbType.Integer,					customerID));
						command.Parameters.Add(PostgreSQLClient.Parameter("ext",			NpgsqlDbType.Text,						ext));
						command.Parameters.Add(PostgreSQLClient.Parameter("ext",			NpgsqlDbType.Text,						ext));
						command.Parameters.Add(PostgreSQLClient.Parameter("filename",		NpgsqlDbType.Text,						filename));
						command.Parameters.Add(PostgreSQLClient.Parameter("color",			NpgsqlDbType.Integer,					color));
						command.Parameters.Add(PostgreSQLClient.Parameter("description",	NpgsqlDbType.Text,						description));
						command.Parameters.Add(PostgreSQLClient.Parameter("tags",			NpgsqlDbType.Text | NpgsqlDbType.Array, tags));
						command.Parameters.Add(PostgreSQLClient.Parameter("width",			NpgsqlDbType.Integer,					width));
						command.Parameters.Add(PostgreSQLClient.Parameter("height",			NpgsqlDbType.Integer,					height));

						command.ExecuteNonQuery();
					}
					conn.Close();
				}

				string awsEnvironment	= ConfigurationManager.AppSettings["Image.Environment"];
				string awsBucket		= ConfigurationManager.AppSettings["Image.Bucket"];
				S3 s3 = S3.S3Cache(awsEnvironment);
				s3.UploadBytes(awsBucket, bytes, $"{hash}{ext}");
				s3.SetAccessControlLevel(awsBucket, $"{hash}{ext}", StandardAccessControlLevel.PublicRead);

				s3.UploadBytes(awsBucket, bytes.GenerateThumbnail(), $"{hash}_t{ext}");
				s3.SetAccessControlLevel(awsBucket, $"{hash}_t{ext}", StandardAccessControlLevel.PublicRead);
			}

			Image image	= new Image();
			image.ID			= hash;
			image.CustomerID	= customerID;
			image.Extension		= ext;
			image.Filename		= filename;
			image.Color			= color;
			image.Description	= description;
			image.Tags			= tags;
			image.Deprecated	= false;
			image.Width			= width;
			image.Height		= height;
			return image;
		}

		public static ImageSearchResult Search(string id, int? customerID, string filename, int? color, string description, string[] tags, string deprecated, int limit, int skip)
		{
			ImageSearchResult	result	= new ImageSearchResult();

			result.Limit	= limit;
			result.Skip		= skip;
			result.Total	= 0;

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				string			sql		= "SELECT id, customerid, extension, filename, color, description, tags, deprecated, width, height, count(*) OVER() AS count FROM images";
				List<string>	where	= new List<string>{ "customerid IS NOT NULL" };

				if(id != null)
					where.Add("id = :id");

				if(customerID.HasValue)
					where.Add("customerid = :customerid");

				if(filename != null)
					where.Add("position(:filename in lower(filename)) != 0");

				if(color.HasValue)
					where.Add("color = :color");

				if(description != null)
					where.Add("position(:description in lower(description)) != 0");

				if(tags != null)
				{
					for(int i = 0; i < tags.Length; ++i)
						where.Add(string.Format(":tag{0} = ANY(tags)", i));
				}

				if(!string.IsNullOrWhiteSpace(deprecated))
				{
					where.Add(string.Format("deprecated = {0}", deprecated == "true" ? "TRUE" : "FALSE"));
				}

				if(where.Count > 0)
					sql += " WHERE " + string.Join(" AND ", where);

				sql += string.Format(" ORDER BY id LIMIT {0} OFFSET {1}", limit, skip);

				using(NpgsqlCommand command = new NpgsqlCommand { CommandText = sql, Connection = conn })
				{
					if(id != null)
						command.Parameters.Add(PostgreSQLClient.Parameter("id",				NpgsqlDbType.Text,		id.ToLower()			));

					if(customerID.HasValue)
						command.Parameters.Add(PostgreSQLClient.Parameter("customerid",		NpgsqlDbType.Integer,	customerID.Value		));


					if(filename != null)
						command.Parameters.Add(PostgreSQLClient.Parameter("filename",		NpgsqlDbType.Text,		filename.ToLower()		));

					if(color.HasValue)
						command.Parameters.Add(PostgreSQLClient.Parameter("color",			NpgsqlDbType.Integer,	color.Value				));

					if(description != null)
						command.Parameters.Add(PostgreSQLClient.Parameter("description",	NpgsqlDbType.Text,		description.ToLower()	));


					if(tags != null)
					{
						for(int i = 0; i < tags.Length; ++i)
							command.Parameters.Add(PostgreSQLClient.Parameter(string.Format("tag{0}", i),	NpgsqlDbType.Text,		tags[i].ToLower()	));
					}

					using (NpgsqlDataReader reader = command.ExecuteReader())
					{
						while(reader.Read())
						{
							Image		image	= new Image();
							image.ID			= reader.Get<string>("id");
							image.CustomerID	= reader.Get<int>("customerID");
							image.Extension		= reader.Get<string>("extension");
							image.Filename		= reader.Get<string>("filename");
							image.Color			= reader.Get<int>("color");
							image.Description	= reader.Get<string>("description");
							image.Tags			= reader.Get<string[]>("tags");
							image.Deprecated	= reader.Get<bool>("deprecated");
							image.Width			= reader.Get<int>("width");
							image.Height		= reader.Get<int>("height");

							result.Total		= (int)reader.Get<long>("count");
							result.Images.Add(image);
						}
						reader.Close();
					}
				}

				conn.Close();
			}

			return result;
		}

		/// <summary>
		/// Search designed for when the user picks an image into an email.
		/// </summary>
		/// <remarks>
		/// <para>Text matching applies one value against all textual fields, using an OR operator.</para>
		/// <para>Always excludes depreciated values.</para>
		/// <para>Always limited to a single customer.</para>
		/// </remarks>
		/// <param name="customerID">Required.</param>
		/// <param name="matchToAnyText">Case insensitive match against any of these fields:
		/// ID, FileName, Description, Tags. For all except ID and tags, it uses a "contains" match.
		/// For ID, it is an exact match.
		/// For tags, it must match to exactly one of the tags.</param>
		/// <param name="color">Optional. Matches to the color field.</param>
		/// <param name="limit">Number of records requested.</param>
		/// <param name="skip">For paging. When 0, it is the first page. Each page addes the value in limit.</param>
		/// <returns></returns>
		public static ImageSearchResult PickerSearch(int customerID, string matchToAnyText, int? color, int limit, int skip)
		{
			const int maxTags = 10;
			ImageSearchResult	result	= new ImageSearchResult();

			result.Limit	= limit;
			result.Skip		= skip;
			result.Total	= 0;

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				string			sql		= "SELECT id, customerid, extension, filename, color, description, tags, deprecated, width, height, count(*) OVER() AS count FROM images";
				sql += " WHERE (customerid = :customerid AND deprecated = FALSE)";
				List<string>	where	= new List<string>();

				if (!String.IsNullOrWhiteSpace(matchToAnyText))
				{
					matchToAnyText = matchToAnyText.Trim();
					where.Add("id = :id");
					where.Add("position(:filename in lower(filename)) != 0");
					where.Add("position(:description in lower(description)) != 0");
					for(int i = 0; i < maxTags; ++i)
						where.Add(string.Format(":tag{0} = ANY(tags)", i));
				}


				if(where.Count > 0)
					sql += " AND (" + string.Join(" OR ", where) + ")";
				if(color.HasValue)
					sql += " AND (color = :color)";

				sql += string.Format(" ORDER BY id LIMIT {0} OFFSET {1}", limit, skip);

				using(NpgsqlCommand command = new NpgsqlCommand { CommandText = sql, Connection = conn })
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("customerid",		NpgsqlDbType.Integer,	customerID		));
					if (!String.IsNullOrWhiteSpace(matchToAnyText))
					{
						string matchToAnyTextLC = matchToAnyText.ToLowerInvariant();
						command.Parameters.Add(PostgreSQLClient.Parameter("id",				NpgsqlDbType.Text,		matchToAnyTextLC	));
						command.Parameters.Add(PostgreSQLClient.Parameter("filename",		NpgsqlDbType.Text,		matchToAnyTextLC	));
						command.Parameters.Add(PostgreSQLClient.Parameter("description",	NpgsqlDbType.Text,		matchToAnyTextLC	));
						for(int i = 0; i < maxTags; ++i)
							command.Parameters.Add(PostgreSQLClient.Parameter(string.Format("tag{0}", i),	NpgsqlDbType.Text,		matchToAnyTextLC	));
					}

					if(color.HasValue)
						command.Parameters.Add(PostgreSQLClient.Parameter("color",			NpgsqlDbType.Integer,	color.Value				));

					using (NpgsqlDataReader reader = command.ExecuteReader())
					{
						while(reader.Read())
						{
							Image		image	= new Image();
							image.ID			= reader.Get<string>("id");
							image.CustomerID	= reader.Get<int>("customerID");
							image.Extension	= reader.Get<string>("extension");
							image.Filename		= reader.Get<string>("filename");
							image.Color			= reader.Get<int>("color");
							image.Description	= reader.Get<string>("description");
							image.Tags			= reader.Get<string[]>("tags");
							image.Deprecated	= reader.Get<bool>("deprecated");
							image.Width			= reader.Get<int>("width");
							image.Height		= reader.Get<int>("height");

							result.Total		= (int)reader.Get<long>("count");
							result.Images.Add(image);
						}
						reader.Close();
					}
				}

				conn.Close();
			}

			return result;
		}


		public static Image Get(string id, int customerID)
		{
			Image	image	= null;

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="SELECT extension, filename, color, description, tags, width, height, deprecated FROM images WHERE id = :id AND customerid = :customerid", Connection=conn })
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("id",			NpgsqlDbType.Text,			id				));
					command.Parameters.Add(PostgreSQLClient.Parameter("customerid",	NpgsqlDbType.Integer,		customerID		));

					using(NpgsqlDataReader reader = command.ExecuteReader())
					{
						if(reader.Read())
						{
							image	= new Image();
							image.ID			= id;
							image.CustomerID	= customerID;
							image.Extension		= reader.Get<string>("extension");
							image.Filename		= reader.Get<string>("filename");
							image.Color			= reader.Get<int>("color");
							image.Description	= reader.Get<string>("description");
							image.Tags			= reader.Get<string[]>("tags");
							image.Deprecated	= reader.Get<bool>("deprecated");
							image.Width			= reader.Get<int>("width");
							image.Height		= reader.Get<int>("height");
						}
						reader.Close();
					}
				}
				conn.Close();
			}

			return image;
		}

		public static void Set(string id, int customerID, string filename, int color, string description, string[] tags, bool deprecated)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="UPDATE images SET filename = :filename, color = :color, description = :description, tags = :tags, deprecated = :deprecated WHERE id = :id AND customerid = :customerid", Connection=conn })
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("id",				NpgsqlDbType.Text,						id					));
					command.Parameters.Add(PostgreSQLClient.Parameter("customerID",		NpgsqlDbType.Integer,					customerID			));
					command.Parameters.Add(PostgreSQLClient.Parameter("filename",		NpgsqlDbType.Text,						filename			));
					command.Parameters.Add(PostgreSQLClient.Parameter("color",			NpgsqlDbType.Integer,					color				));
					command.Parameters.Add(PostgreSQLClient.Parameter("description",	NpgsqlDbType.Text,						description			));
					command.Parameters.Add(PostgreSQLClient.Parameter("tags",			NpgsqlDbType.Text | NpgsqlDbType.Array,	tags				));
					command.Parameters.Add(PostgreSQLClient.Parameter("deprecated",		NpgsqlDbType.Boolean,					deprecated			));

					command.ExecuteNonQuery();
				}
				conn.Close();
			}
		}

		public static Dictionary<string, ImageDuplicateCheckResult> DuplicateCheck(List<ImageDuplicateCheck> checks)
		{
			Dictionary<string, ImageDuplicateCheckResult>	results	= new Dictionary<string, ImageDuplicateCheckResult>();

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				Dictionary<string, List<string>>				keys	= new Dictionary<string, List<string>>();

				foreach(ImageDuplicateCheck check in checks)
				{
					ImageDuplicateCheckResult	dcr	= new ImageDuplicateCheckResult(check.Filename);
					results.Add(check.ID, dcr);

					string	key	= string.Format("{0}♦{1}", check.Sha1, check.CustomerID);
					if(keys.ContainsKey(key))
					{
						foreach(string s in keys[key])
							dcr.LocalDuplicates.Add(s);
						keys[key].Add(check.ID);
					}
					else
					keys.Add(key, new List<string> { check.ID });

					using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="SELECT 0 FROM images WHERE id = :id AND customerid = :customerid", Connection=conn })
					{
						command.Parameters.Add(PostgreSQLClient.Parameter("id",				NpgsqlDbType.Text,						check.Sha1			));
						command.Parameters.Add(PostgreSQLClient.Parameter("customerID",		NpgsqlDbType.Integer,					check.CustomerID	));

						if(command.ExecuteScalar() != null)
							dcr.CloudDuplicate	= true;
					}
				}
			}

			return results;
		}

		/// <summary>
		/// Converts the parameters into its DataURI representation.
		/// </summary>
		/// <param name="fileContent"></param>
		/// <param name="mimeType"></param>
		/// <returns></returns>
		public static string FileContentToDataURI(byte[] fileContent, string mimeType)
		{
			return $"data:{mimeType};base64,{Convert.ToBase64String(fileContent)}";
		}

		/// <summary>
		/// Evaluates the bytes of an image file to see if it appears in the Image Library.
		/// </summary>
		/// <param name="fileContent">The bytes read from the file.</param>
		/// <param name="mimeType">The mime type of the file, such as image/png or image/jpeg.</param>
		/// <returns>Returns all customers with that image, or an empty list.</returns>
		public static List<Image> SearchByFileContent(byte[] fileContent, string mimeType)
		{
			string dataURI = FileContentToDataURI(fileContent, mimeType);
			string hash = string.Join("",
				((new SHA1Managed()).ComputeHash(Encoding.UTF8.GetBytes(dataURI))).Select(x => x.ToString("x2")).ToArray());

			List<Image>	images = new List<Image>();

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand command = new NpgsqlCommand	{ CommandText="SELECT customerid, extension, filename, color, description, tags, width, height, deprecated FROM images WHERE id = :id", Connection=conn })
				{
					command.Parameters.Add(PostgreSQLClient.Parameter("id", NpgsqlDbType.Text,	hash));

					using(NpgsqlDataReader reader = command.ExecuteReader())
					{
						while(reader.Read())
						{
							Image image	= new Image();
							image.ID	= hash;
							image.CustomerID	= reader.Get<int>("customerid");
							image.Extension	= reader.Get<string>("extension");
							image.Filename		= reader.Get<string>("filename");
							image.Color			= reader.Get<int>("color");
							image.Description	= reader.Get<string>("description");
							image.Tags			= reader.Get<string[]>("tags");
							image.Deprecated	= reader.Get<bool>("deprecated");
							image.Width			= reader.Get<int>("width");
							image.Height		= reader.Get<int>("height");
							images.Add(image);
						}
						reader.Close();
					}
				}
				conn.Close();
			}

			return images;
		}
	}
}
