using System;
using System.Collections.Generic;
using System.Text;
using System.Text.RegularExpressions;
using Newtonsoft.Json;

namespace Eliza.Nova.Common.ApplicationContent.Objects.Definitions
{
	[JsonObject(MemberSerialization.OptIn)]
	public class ScheduleRange: IEquatable<ScheduleRange>
	{
		#region Constructors
		public ScheduleRange()
		{
			this.DaysOfTheWeek	= new Dictionary<DayOfWeek,bool>();
		}

		public ScheduleRange(string daysOfTheWeek, string startTime, string endTime)
			:this()
		{
			if(string.IsNullOrWhiteSpace(daysOfTheWeek))	throw new ArgumentNullException(nameof(daysOfTheWeek),	"It should follow the format [Mo][Tu][We][Th][Fr][Sa][Su]");
			if(string.IsNullOrWhiteSpace(startTime))		throw new ArgumentNullException(nameof(startTime),		"It should follow the format hh:mm");
			if(string.IsNullOrWhiteSpace(endTime))			throw new ArgumentNullException(nameof(endTime),		"It should follow the format hh:mm");

			Match	m	= reDaysOfTheWeek.Match(daysOfTheWeek);
			if(!m.Success)
				throw new ArgumentException("You have specified an invalid range for your schedule: " + daysOfTheWeek + System.Environment.NewLine + "The days of the week for a range must be specified as MoTuWeThFrSaSu. Spaces are allowed and case is ignored but they must be in order and spelled correctly.");

			TimeSpan	st;
			if(!TimeSpan.TryParse(startTime, out st))
				throw new ArgumentException("You have specified an invalid start time for your schedule: " + startTime + System.Environment.NewLine + "The start time should be specified as hh:mm");
			this.StartTime	= st;

			TimeSpan	et;
			if(!TimeSpan.TryParse(endTime, out et))
				throw new ArgumentException("You have specified an invalid end time for your schedule: " + endTime + System.Environment.NewLine + "The start time should be specified as hh:mm");
			this.EndTime	= et;

			if(this.EndTime.CompareTo(this.StartTime) <= 0)
				throw new ArgumentException("You have specified an invalid start and end time for your schedule: Start(" + startTime + ") End(" + endTime + ")" + System.Environment.NewLine + "The start time must be earlier than the end time.");

			this.DaysOfTheWeek.Add(DayOfWeek.Monday,	!string.IsNullOrEmpty(m.Groups[1].Value));
			this.DaysOfTheWeek.Add(DayOfWeek.Tuesday,	!string.IsNullOrEmpty(m.Groups[2].Value));
			this.DaysOfTheWeek.Add(DayOfWeek.Wednesday, !string.IsNullOrEmpty(m.Groups[3].Value));
			this.DaysOfTheWeek.Add(DayOfWeek.Thursday,	!string.IsNullOrEmpty(m.Groups[4].Value));
			this.DaysOfTheWeek.Add(DayOfWeek.Friday,	!string.IsNullOrEmpty(m.Groups[5].Value));
			this.DaysOfTheWeek.Add(DayOfWeek.Saturday,	!string.IsNullOrEmpty(m.Groups[6].Value));
			this.DaysOfTheWeek.Add(DayOfWeek.Sunday,	!string.IsNullOrEmpty(m.Groups[7].Value));
		}
		#endregion Constructors
		#region Constants
		private static readonly	Regex						reDaysOfTheWeek				= new Regex(@"^\s*(MO)?\s*(TU)?\s*(WE)?\s*(TH)?\s*(FR)?\s*(SA)?\s*(SU)?\s*$", RegexOptions.CultureInvariant | RegexOptions.IgnoreCase);
		#endregion Constants
		#region Properties
		[JsonProperty]
		public					Dictionary<DayOfWeek, bool>	DaysOfTheWeek				{ get; set; }

		[JsonProperty]
		public					TimeSpan					StartTime					{ get; set; }

		[JsonProperty]
		public					TimeSpan					EndTime						{ get; set; }
		#endregion Properties
		#region Methods
		public					bool						IsValid(DateTime now)
		{
			return this.DaysOfTheWeek[now.DayOfWeek] && now.TimeOfDay.CompareTo(this.StartTime) >= 0 && now.TimeOfDay.CompareTo(this.EndTime) < 0;
		}

		public					bool						OverlapsWith(ScheduleRange targetRange)
		{
			foreach(DayOfWeek day in targetRange.DaysOfTheWeek.Keys)
			{
				if(targetRange.DaysOfTheWeek[day] && this.DaysOfTheWeek[day])
				{
					int targetStartRelativeToMyStart	= targetRange.StartTime.CompareTo(this.StartTime);
					int targetStartRelativeToMyEnd		= targetRange.StartTime.CompareTo(this.EndTime);
					int targetEndRelativeToMyEnd		= targetRange.EndTime.CompareTo(this.EndTime);
					int targetEndRelativeToMyStart		= targetRange.EndTime.CompareTo(this.StartTime);

					if
					(
						// target start between my start and end, allowed to overlap with my end
						(targetStartRelativeToMyStart	>= 0 && targetStartRelativeToMyEnd	<  0)		||
						// target end between my start and end, allowed to overlap with my start
						(targetEndRelativeToMyStart		>  0 && targetEndRelativeToMyEnd	<= 0)		||
						// my start and end completely within target start and end
						(targetStartRelativeToMyStart	<  0 && targetEndRelativeToMyEnd	>  0)
					)
					{
						return true;
					}
				}
			}

			return false;
		}

		public override			string						ToString()
		{
			StringBuilder	sb	= new StringBuilder();

			sb.Append('\t');

			if(this.DaysOfTheWeek[DayOfWeek.Monday])	sb.Append("Mo");
			if(this.DaysOfTheWeek[DayOfWeek.Tuesday])	sb.Append("Tu");
			if(this.DaysOfTheWeek[DayOfWeek.Wednesday])	sb.Append("We");
			if(this.DaysOfTheWeek[DayOfWeek.Thursday])	sb.Append("Th");
			if(this.DaysOfTheWeek[DayOfWeek.Friday])	sb.Append("Fr");
			if(this.DaysOfTheWeek[DayOfWeek.Saturday])	sb.Append("Sa");
			if(this.DaysOfTheWeek[DayOfWeek.Sunday])	sb.Append("Su");

			sb.Append(" from ").Append(this.StartTime.ToString(@"hh\:mm")).Append(" to ").Append(this.EndTime.ToString(@"hh\:mm"));

			return sb.ToString();
		}
		#endregion Methods
		#region IEquatable
		public					bool			Equals(ScheduleRange other)
		{
			return	other != null																			&&
					this.DaysOfTheWeek.EqualsDictionary(other.DaysOfTheWeek)								&&
					this.StartTime.Equals(other.StartTime)													&&
					this.EndTime.Equals(other.EndTime);
		}

		public override			bool			Equals(object other)
		{
			return	other != null																			&&
					other is ScheduleRange																	&&
					this.Equals(other as ScheduleRange);
		}

		public override int GetHashCode()
		{
			return this.ToString().GetHashCode();
		}

		public static bool operator ==(ScheduleRange c1, ScheduleRange c2)
		{
			return object.Equals(c1, null) ? Object.Equals(c2, null)  : c1.Equals(c2);
		}

		public static bool operator !=(ScheduleRange c1, ScheduleRange c2)
		{
			return object.Equals(c1, null) ? !Object.Equals(c2, null) : !c1.Equals(c2);
		}
		#endregion IEquatable
	}
}

