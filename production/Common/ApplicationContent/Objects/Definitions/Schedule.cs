using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using Eliza.Nova.Common.EntityVersionComparison.Attributes;
using Eliza.Nova.Common.ApplicationContent.Objects.Functions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonObject(MemberSerialization.OptIn)]
	public class Schedule : Definition, IEquatable<Schedule>
	{
		#region Constructors
		public					Schedule()
			:this(null, null, TimeZone.CurrentTimeZone.GetUtcOffset(DateTime.Now))
		{
		}

		public					Schedule(string name, TimeSpan gmtTimeShift)
			:this(name, null, gmtTimeShift)
		{
		}

		public					Schedule(string name, double gmtTimeShift)
			:this(name, null, TimeSpan.FromHours(gmtTimeShift))
		{
		}

		public					Schedule(string name, List<ScheduleRange> ranges)
			:this(name, ranges, TimeZone.CurrentTimeZone.GetUtcOffset(DateTime.Now))
		{
		}

		public					Schedule(string name)
			:this(name, null, TimeZone.CurrentTimeZone.GetUtcOffset(DateTime.Now))
		{
		}

		public					Schedule(string name, List<ScheduleRange> ranges, double gmtTimeShift)
			:this(name, ranges, TimeSpan.FromHours(gmtTimeShift))
		{
		}

		public					Schedule(string name, List<ScheduleRange> ranges, TimeSpan gmtTimeShift)
		:base(name)
		{
			this.Ranges			= new List<ScheduleRange>();
			this.GMTTimeShift	= gmtTimeShift;

			if(ranges != null)
			{
				foreach(ScheduleRange range in ranges)
					this.AddRange(range);
			}
		}

		#endregion
		#region Properties
		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public override		DataType	DataType		{ get { return DataType.Boolean; } set { } }

		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public				TimeSpan				GMTTimeShift		{ get; set; }

		/// <summary>
		/// Alternative to GMTTimeShift that identifies a Parameter or Variable Definition
		/// name. This definition is expected to contain a string that can be converted
		/// into a Timespan that becomes the GMTTimeShift.
		/// This this field is assigned, GMTTimeShift's value is not used.
		/// </summary>
		[DifferenceDetector] [SimilarityDetector]
		[JsonProperty]
		public					string					GMTSourceDefinition { get; set; }

		//!!!PENDING: Difference detection
		[JsonProperty(TypeNameHandling=TypeNameHandling.None)]
		public					List<ScheduleRange>		Ranges				{ get; set; }

		[JsonProperty]
		public override			int						Length				{ get { return 0; } }

		[JsonIgnore]
		public override			SpokenAs				SpeakAs				{ get { return SpokenAs.UNKNOWN; } }
		#endregion
		#region Methods
		public override Value ResolveValue(DefinitionResolver resolver)
		{
			TimeSpan timeShift = this.GMTTimeShift;
			if(!String.IsNullOrWhiteSpace(this.GMTSourceDefinition))
			{
				var temp = resolver.GetValue(this.GMTSourceDefinition).AsString(resolver.CultureInfo);
				if(!TimeSpan.TryParse(temp, out timeShift))
					timeShift = this.GMTTimeShift;
			}

			var now			= resolver.GetValue("System Date").AsDateTime(resolver.CultureInfo);
			var shiftedNow	= now.Add(TimeZone.CurrentTimeZone.GetUtcOffset(now).Negate()).Add(timeShift);

			return new Value(this.Ranges.Any((r) => r.IsValid(shiftedNow)), DataType.Boolean);
		}

		public					void					AddRange(string daysOfTheWeek, string startTime, string endTime)
		{
			this.AddRange(new ScheduleRange(daysOfTheWeek, startTime, endTime));
		}

		public					void					AddRange(ScheduleRange newRange)
		{
			if(newRange == null) throw new ArgumentNullException("newRange");

			foreach(ScheduleRange range in this.Ranges)
			{
				if(range.Equals(newRange))
					return;
				else
				if(range.OverlapsWith(newRange))
					throw new InvalidOperationException("The range " + newRange.ToString() + " conflicts witht the existing range " + range.ToString() + "Please make sure you do not have overlapping or conflicting ranges in your schedule.");
			}

			this.Ranges.Add(newRange);
		}

		public override			string					ToString()
		{
			StringBuilder	sb	= new StringBuilder();

			if(this.Ranges.Count > 0)
			{
				sb.Append("Schedule:");

				for(int i = 0; i < this.Ranges.Count; i++)
				{
					sb.AppendLine().Append(this.Ranges[i].ToString());
				}
			}

			return sb.ToString();
		}

		public override List<string> GetChildDefinitionNames()
		{
			if (!String.IsNullOrWhiteSpace(this.GMTSourceDefinition))
				return new List<string> { this.GMTSourceDefinition };
			return null;
		}
		#endregion Methods
		#region IEquatable
		public					bool					Equals(Schedule other)
		{
			return	other != null																&&
					base.Equals(other)															&&
					this.GMTTimeShift.Equals(other.GMTTimeShift)								&&
					this.GMTSourceDefinition == null
					? other.GMTSourceDefinition == null 
					: this.GMTSourceDefinition.Equals(other.GMTSourceDefinition)				&&
					this.Ranges.EqualsList(other.Ranges);
		}
		#endregion IEquatable
	}
}
