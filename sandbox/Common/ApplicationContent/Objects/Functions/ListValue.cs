using System.Collections.Generic;
using System.Globalization;
using System.Text;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Functions
{
	public class ListValue
	{
		#region Constructors
		public		ListValue()
		{
			this.Values = new List<string>();
			this.Coordinator	= Coordinator.None;
			this.Separator		= ",";
		}
		#endregion
		#region Properties
		public		Coordinator					Coordinator		{ get; private set; }

		public		string						Separator		{ get; private set; }

		public		List<string>				Values			{ get; private set; }

		public		int							Length			{ get { return this.Values.Count; } }
		#endregion
		#region Methods
		public		void Add(string text)
		{
			Values.Add(text);
		}

		public		ListValue SetCoordinator(Coordinator coordinator)
		{
			this.Coordinator	= coordinator;
			return this;
		}

		public		ListValue SetSeparator(string separator)
		{
			this.Separator		= separator;
			return this;
		}

		public		string ToString(CultureInfo culture = null)
		{
			if(culture == null)	culture = CultureInfo.InvariantCulture;

			var sb	= new StringBuilder();
			switch (this.Values.Count)
			{
				case 0:
					break;
				case 1:
					sb.Append(this.Values[0]);
					break;
				default:
					for(var i = 0; i < this.Values.Count - 1; ++i)
					{
						if(i > 0)	sb.Append(this.Separator).Append(' ');
						sb.Append(this.Values[i]);
					}

					if(Values.Count > 1)
					{
						switch(this.Coordinator)
						{
							case Coordinator.None:	sb.Append(this.Separator).Append(' ');	break;
							case Coordinator.And:	sb.Append(' ').Append("and").Append(' ');			break;		//TODO we should lookup the language specific version of "and" and "or"
							case Coordinator.Or:	sb.Append(' ').Append("or").Append(' ');			break;
						}
						sb.Append(this.Values[this.Values.Count - 1]);
					}
					break;
			}

			return sb.ToString();
		}
		#endregion
	}
}
