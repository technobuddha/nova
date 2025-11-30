using Newtonsoft.Json;
using System;
using System.Collections.Generic;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Directories
{
	[JsonObject(MemberSerialization.OptIn)]
	public class DirectoryLeaf: IEquatable<DirectoryLeaf>
	{
		#region Constructor
		public DirectoryLeaf
		(	DirectoryType	type,
			int				identifier,
			string			name,
			int				level=0
		)
		{
			this.Children	= new List<DirectoryLeaf>();
			this.Li_attr	= new Dictionary<string, string>();
			this.A_attr		= new Dictionary<string, string>();
			this.State		= new DirectoryState();

			this.Text		= name;


			switch(type)
			{
				case DirectoryType.Root0:
				{
					this.Id				= "directory-" + identifier.ToString();
					this.Icon			= "/Images/Icons/16/6DA8D5/folder-full.png";
					this.State.Opened	= true;
					this.Li_attr.Add("type",			"root0");
					this.Li_attr.Add("directoryID",		identifier.ToString());
					this.Li_attr.Add("level",			level.ToString());
					break;
				}

				case DirectoryType.Root1:
				{
					this.Id				= "directory-" + identifier.ToString();
					this.Icon			= "/Images/Icons/16/6DA8D5/folder-full.png";
					this.State.Opened	= true;
					this.Li_attr.Add("type",			"root1");
					this.Li_attr.Add("directoryID",		identifier.ToString());
					this.Li_attr.Add("level",			level.ToString());
					break;
				}


				case DirectoryType.Folder:
				{
					this.Id				= "directory-" + identifier.ToString();
					this.Icon			= "/Images/Icons/16/6DA8D5/folder-full.png";
					this.Li_attr.Add("type",			"directory");
					this.Li_attr.Add("directoryID",		identifier.ToString());
					this.Li_attr.Add("level",			level.ToString());
					break;
				}

				case DirectoryType.Customer:
				{
					this.Id				= "customer-" + identifier.ToString();
					this.Icon			= "/Images/Icons/16/6DA8D5/customer.png";
					this.Li_attr.Add("type",			"customer");
					this.Li_attr.Add("customerID",		identifier.ToString());
					this.Li_attr.Add("level",			level.ToString());
					break;
				}

				case DirectoryType.Program:
				{
					this.Id				= "program-" + identifier.ToString();
					this.Icon			= "/Images/Icons/16/6DA8D5/program.png";
					this.Li_attr.Add("type",			"program");
					this.Li_attr.Add("programID",		identifier.ToString());
					this.Li_attr.Add("level",			level.ToString());
					break;
				}


				case DirectoryType.Application:
				{
					this.Id				= "application-" + identifier.ToString();
					this.Icon			= "/Images/Icons/16/6DA8D5/application.png";
					this.Li_attr.Add("type",			"application");
					this.Li_attr.Add("applicationID",	identifier.ToString());
					break;
				}
			}
		}
		#endregion

		#region Properties
		[JsonProperty(PropertyName="id")]
		public	string						Id					{ get; set; }

		[JsonProperty(PropertyName="text")]
		public	string						Text				{ get; set; }

		[JsonProperty(PropertyName="icon")]
		public	string						Icon				{ get; set; }

		[JsonProperty(PropertyName="state", TypeNameHandling=TypeNameHandling.None)]
		public	DirectoryState				State				{ get; set; }

		[JsonProperty(PropertyName="children", ItemTypeNameHandling=TypeNameHandling.None)]
		public	List<DirectoryLeaf>			Children			{ get; set; }

		[JsonProperty(PropertyName="li_attr", TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<string, string>	Li_attr				{ get; set; }

		[JsonProperty(PropertyName="a_attr", TypeNameHandling=TypeNameHandling.None)]
		public	Dictionary<string, string>	A_attr				{ get; set; }
		#endregion

		#region IEquatable
		public bool Equals(DirectoryLeaf other)
		{
			return	(other != null																						) &&
					(this.GetType() == other.GetType()																	) &&
					(this.Id		== null ? other.Id			== null : this.Id.Equals(other.Id)						) &&
					(this.Text		== null ? other.Text		== null : this.Text.Equals(other.Text)					) &&
					(this.Icon		== null ? other.Icon		== null : this.Icon.Equals(other.Icon)					) &&
					(this.State		== null ? other.State		== null : this.State.Equals(other.State)				) &&
					(this.Children	== null ? other.Children	== null : this.Children.EqualsList(other.Children)		) &&
					(this.Li_attr	== null ? other.Li_attr		== null : this.Li_attr.EqualsDictionary(other.Li_attr)	) &&
					(this.A_attr	== null ? other.A_attr		== null : this.A_attr.EqualsDictionary(other.A_attr)	);
		}
		#endregion
	}
}
