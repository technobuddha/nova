using System;
using System.ComponentModel;

namespace Eliza.Nova.Common.ApplicationContent.Objects.AudioPrompts
{
	/// <summary>
	/// Class TimeRange
	/// </summary>
	public class TimeRange: IComparable, INotifyPropertyChanged
	{
		/// <summary>
		/// Initializes a new instance of the <see cref="TimeRange"/> class.
		/// </summary>
		public TimeRange()
		{
		}

		/// <summary>
		/// Initializes a new instance of the <see cref="TimeRange"/> class.
		/// </summary>
		/// <param name="start">The start.</param>
		/// <param name="end">The end.</param>
		public TimeRange(TimeSpan start, TimeSpan end)  
		{
			this.Start	= start;
			this.End	= end;
		}

		private	TimeSpan?	start;
		private	TimeSpan?	end;

		/// <summary>
		/// Gets or sets the start.
		/// </summary>
		/// <value>The start.</value>
		public TimeSpan?	Start		{ get { return start;	} set { if(value != start)	{ start	= value; OnPropertyChanged("Start");	} } }
		/// <summary>
		/// Gets or sets the end.
		/// </summary>
		/// <value>The end.</value>
		public TimeSpan?	End			{ get { return end;		} set { if(value != end)	{ end	= value; OnPropertyChanged("End");		} } }
		/// <summary>
		/// Gets a value indicating whether this instance has value.
		/// </summary>
		/// <value><c>true</c> if this instance has value; otherwise, <c>false</c>.</value>
		public bool			HasValue	{ get { return Start.HasValue || End.HasValue; } }

		/// <summary>
		/// Returns a <see cref="System.String" /> that represents this instance.
		/// </summary>
		/// <returns>A <see cref="System.String" /> that represents this instance.</returns>
		public override string ToString()  
		{
			TimeSpan TimeSpan = this.Start.Value;  
			string str1 = TimeSpan.ToString(@"hh\:mm\:ss\.ff");
			string str2 = " - ";  
			TimeSpan = this.End.Value;  
			string str3 = TimeSpan.ToString(@"hh\:mm\:ss\.ff");
			return str1 + str2 + str3;  
		}

		/// <summary>
		/// Determines whether the specified TimeSpan is in range
		/// </summary>
		/// <param name="timeSpan">The time span.</param>
		/// <returns><c>true</c> if the specified TimeSpan is in range otherwise, <c>false</c>.</returns>
		/// <exception cref="System.NullReferenceException"></exception>
		public bool IsInRange(TimeSpan timeSpan)  
		{
			if(!this.HasValue)
				throw new NullReferenceException();
			if(!this.End.HasValue)
				return timeSpan >= this.Start.Value;
			if(!this.Start.HasValue)
				return timeSpan <= this.End.Value;
			return timeSpan >= this.Start.Value && timeSpan <= this.End.Value;  
		}

		/// <summary>
		/// Compares the current instance with another object of the same type and returns an integer that indicates whether the current instance precedes, follows, or occurs in the same position in the sort order as the other object.
		/// </summary>
		/// <param name="obj">An object to compare with this instance.</param>
		/// <returns>A value that indicates the relative order of the objects being compared. The return value has these meanings: Value Meaning Less than zero This instance is less than <paramref name="obj" />. Zero This instance is equal to <paramref name="obj" />. Greater than zero This instance is greater than <paramref name="obj" />.</returns>
		public int CompareTo(Object obj)
		{
			if(obj is TimeRange)
			{
				TimeRange	d = obj as TimeRange;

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
