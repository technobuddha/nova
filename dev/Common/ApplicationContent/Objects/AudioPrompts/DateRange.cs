using System;
using System.ComponentModel;

namespace Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts
{
	/// <summary>
	/// Class DateRange
	/// </summary>
	public class DateRange: IComparable, INotifyPropertyChanged
	{
		/// <summary>
		/// Initializes a new instance of the <see cref="DateRange"/> class.
		/// </summary>
		public DateRange()
		{
		}

		/// <summary>
		/// Initializes a new instance of the <see cref="DateRange"/> class.
		/// </summary>
		/// <param name="start">The start.</param>
		/// <param name="end">The end.</param>
		public DateRange(DateTime start, DateTime end)  
		{
			this.Start	= start;
			this.End	= end;
		}

		private	DateTime?	start;
		private	DateTime?	end;

		/// <summary>
		/// Gets or sets the start.
		/// </summary>
		/// <value>The start.</value>
		public DateTime?	Start		{ get { return start;	} set { if(value != start)	{ start	= value; OnPropertyChanged("Start");	} } }
		/// <summary>
		/// Gets or sets the end.
		/// </summary>
		/// <value>The end.</value>
		public DateTime?	End			{ get { return end;		} set { if(value != end)	{ end	= value; OnPropertyChanged("End");		} } }
		/// <summary>
		/// Gets a value indicating whether this instance has value.
		/// </summary>
		/// <value><c>true</c> if this instance has value; otherwise, <c>false</c>.</value>
		public bool			HasValue	{ get { return Start.HasValue|| End.HasValue; } }

		/// <summary>
		/// Returns a <see cref="System.String" /> that represents this instance.
		/// </summary>
		/// <returns>A <see cref="System.String" /> that represents this instance.</returns>
		public override string ToString()  
		{
			DateTime dateTime = this.Start.Value;  
			string str1 = dateTime.ToString("dd/MM/yyyy");  
			string str2 = " - ";  
			dateTime = this.End.Value;  
			string str3 = dateTime.ToString("dd/MM/yyyy");  
			return str1 + str2 + str3;  
		}

		/// <summary>
		/// To the time span.
		/// </summary>
		/// <returns>TimeSpan.</returns>
		/// <exception cref="System.NullReferenceException"></exception>
		public TimeSpan ToTimeSpan()  
		{
			if(!this.Start.HasValue || !this.End.HasValue)
				throw new NullReferenceException();
			return new TimeSpan(this.End.Value.Ticks - this.Start.Value.Ticks);
		}

		/// <summary>
		/// Determines whether [is in range] [the specified date].
		/// </summary>
		/// <param name="date">The date.</param>
		/// <returns><c>true</c> if [is in range] [the specified date]; otherwise, <c>false</c>.</returns>
		/// <exception cref="System.NullReferenceException"></exception>
		public bool IsInRange(DateTime date)  
		{
			if(!this.HasValue)
				throw new NullReferenceException();
			if(!this.End.HasValue)
				return date >= this.Start.Value;
			if(!this.Start.HasValue)
				return date <= this.End.Value;
			return date >= this.Start.Value && date <= this.End.Value;  
		}

		/// <summary>
		/// Compares the current instance with another object of the same type and returns an integer that indicates whether the current instance precedes, follows, or occurs in the same position in the sort order as the other object.
		/// </summary>
		/// <param name="obj">An object to compare with this instance.</param>
		/// <returns>A value that indicates the relative order of the objects being compared. The return value has these meanings: Value Meaning Less than zero This instance is less than <paramref name="obj" />. Zero This instance is equal to <paramref name="obj" />. Greater than zero This instance is greater than <paramref name="obj" />.</returns>
		public int CompareTo(Object obj)
		{
			if(obj is DateRange)
			{
				DateRange	d = obj as DateRange;

				if(!this.HasValue && !d.HasValue)				return 0;
				if(!this.HasValue)								return -1;
				if(!d.HasValue)									return 1;
				if(d.Start == this.Start && d.End == this.End)	return 0;
				if(this.Start.HasValue)
					return this.Start.Value.CompareTo(d.Start.Value);
				else
					return this.End.Value.CompareTo(d.End.Value);

			}
			else
				return -1;
		}

		#region INotifyPropertyChanged
		/// <summary>
		/// Occurs when a property value changes.
		/// </summary>
		public event PropertyChangedEventHandler	PropertyChanged;

		/// <summary>
		/// Raises the <see cref="E:PropertyChanged" /> event.
		/// </summary>
		/// <param name="args">The <see cref="PropertyChangedEventArgs"/> instance containing the event data.</param>
		protected void OnPropertyChanged(PropertyChangedEventArgs args)
		{
			if(PropertyChanged != null) PropertyChanged(this, args);
		}

		/// <summary>
		/// Called when a property changes.
		/// </summary>
		/// <param name="propertyName">Name of the property.</param>
		protected void OnPropertyChanged(string propertyName)
		{
			this.OnPropertyChanged(new PropertyChangedEventArgs(propertyName));
		}
		#endregion
	} 
}
