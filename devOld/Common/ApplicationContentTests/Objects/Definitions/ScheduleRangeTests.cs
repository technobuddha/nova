using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Microsoft.VisualStudio.TestTools.UnitTesting;
using System;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests
{
	[TestClass]
	public class ScheduleRangeTests
	{
		private static readonly			string	_daysOfTheWeek		= "MoTuWeThFrSaSu";
		private static readonly			string	_startTime			= "00:00";
		private static readonly			string	_endTime			= "23:59";

		#region Constructor
		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public	void	ScheduleRange_Constructor()
		{
			ScheduleRange	range	= new ScheduleRange(_daysOfTheWeek, _startTime, _endTime);

			Assert.IsNotNull(range);
			Assert.AreEqual(_startTime, range.StartTime.ToString(@"hh\:mm"));
			Assert.AreEqual(_endTime,	range.EndTime.ToString(@"hh\:mm"));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentNullException))]
		public	void	ScheduleRange_ConstructorThrowsExceptionIfDaysOfTheWeekIsNull()
		{
			new ScheduleRange(null, _startTime, _endTime);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentNullException))]
		public	void	ScheduleRange_ConstructorThrowsExceptionIfDaysOfTheWeekIsEmpty()
		{
			new ScheduleRange(string.Empty, _startTime, _endTime);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentNullException))]
		public	void	ScheduleRange_ConstructorThrowsExceptionIfDaysOfTheWeekIsWhitespace()
		{
			new ScheduleRange(" ", _startTime, _endTime);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentNullException))]
		public	void	ScheduleRange_ConstructorThrowsArgExceptionIfStartTimeIsNull()
		{
			new ScheduleRange(_daysOfTheWeek, null, _endTime);
		}
		
		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentNullException))]
		public	void	ScheduleRange_ConstructorThrowsArgExceptionIfStartTimeIsEmpty()
		{
			new ScheduleRange(_daysOfTheWeek, string.Empty, _endTime);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentNullException))]
		public	void	ScheduleRange_ConstructorThrowsArgExceptionIfStartTimeIsWhiteSpace()
		{
			new ScheduleRange(_daysOfTheWeek, " ", _endTime);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentNullException))]
		public	void	ScheduleRange_ConstructorThrowsArgExceptionIfEndTimeIsNull()
		{
			new ScheduleRange(_daysOfTheWeek, _startTime, null);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentNullException))]
		public	void	ScheduleRange_ConstructorThrowsArgExceptionIfEndTimeIsEmpty()
		{
			new ScheduleRange(_daysOfTheWeek, _startTime, string.Empty);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentNullException))]
		public	void	ScheduleRange_ConstructorThrowsArgExceptionIfEndTimeIsWhitespace()
		{
			new ScheduleRange(_daysOfTheWeek, _startTime, " ");
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentException))]
		public	void	ScheduleRange_ConstructorThrowsArgExceptionIfDaysOfTheWeekIsNonConformant()
		{
			new ScheduleRange("xx", _startTime, _endTime);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentException))]
		public	void	ScheduleRange_ConstructorThrowsArgExceptionIfStartTimeIsNonConformant()
		{
			new ScheduleRange(_daysOfTheWeek, "xx", _endTime);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentException))]
		public	void	ScheduleRange_ConstructorThrowsArgExceptionIfEndTimeIsNonConformant()
		{
			new ScheduleRange(_daysOfTheWeek, _startTime, "xx");
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentException))]
		public void		ScheduleRange_ConstructorThrowsArgExceptionIfEndTimeIsBeforeStartTime()
		{
			new ScheduleRange(_daysOfTheWeek, _endTime, _startTime);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		[ExpectedException(typeof(ArgumentException))]
		public void		ScheduleRange_ConstructorThrowsArgExceptionIfEndTimeIsEqualToStartTime()
		{
			new ScheduleRange(_daysOfTheWeek, _startTime, _startTime);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void		ScheduleRange_CanCreateWithVariationsOnDaysOfTheWeek()
		{
			string[]	starts	= new string[] { string.Empty, " " };
			string[]	ends	= new string[] { string.Empty, " " };
			string[]	mos		= new string[] { "mo", "Mo", "mO", "MO", " ", string.Empty };
			string[]	tus		= new string[] { "tu", "Tu", "tU", "TU", " ", string.Empty };
			string[]	wes		= new string[] { "we", "We", "wE", "WE", " ", string.Empty };
			string[]	ths		= new string[] { "th", "Th", "tH", "TH", " ", string.Empty };
			string[]	frs		= new string[] { "fr", "Fr", "fR", "FR", " ", string.Empty };
			string[]	sas		= new string[] { "sa", "Sa", "sA", "SA", " ", string.Empty };
			string[]	sus		= new string[] { "su", "Su", "sU", "SU", " ", string.Empty };

			foreach(string start in starts)
			{
				foreach(string mo in mos)
				{
					foreach(string tu in tus)
					{
						foreach(string we in wes)
						{
							foreach(string th in ths)
							{
								foreach(string fr in frs)
								{
									foreach(string sa in sas)
									{
										foreach(string su in sus)
										{
											foreach(string end in ends)
											{
												string dotw = start + mo + tu + we + th + fr + sa + su + end;
												if(!string.IsNullOrWhiteSpace(dotw))
												{
													new ScheduleRange(dotw, _startTime, _endTime);
												}
											}
										}
									}
								}
							}
						}
					}
				}
			}
		}
		#endregion Constructor

		#region Overlap
		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_OverlapsWithReturnsFalseWhenTwoIsAfterOneAndNonAdjacent()
		{
			ScheduleRange	range1	= new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange	range2	= new ScheduleRange("Mo", "13:00", "15:00");
			Assert.IsFalse(range2.OverlapsWith(range1));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_OverlapsWithReturnsFalseWhenTwoIsAfterOneAndAdjacent()
		{
			ScheduleRange	range1	= new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange	range2	= new ScheduleRange("Mo", "12:00", "15:00");
			Assert.IsFalse(range2.OverlapsWith(range1));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_OverlapsWithReturnsFalseWhenTwoIsBeforeOneAndNonAdjacent()
		{
			ScheduleRange	range1	= new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange	range2	= new ScheduleRange("Mo", "06:00", "08:00");
			Assert.IsFalse(range2.OverlapsWith(range1));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_OverlapsWithReturnsFalseWhenTwoIsBeforeOneAndAdjacent()
		{
			ScheduleRange range1 = new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange range2 = new ScheduleRange("Mo", "06:00", "09:00");
			Assert.IsFalse(range2.OverlapsWith(range1));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_OverlapsWithReturnsFalseWhenTwoIsSameAsOneOnADifferentDay()
		{
			ScheduleRange range1 = new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange range2 = new ScheduleRange("Tu", "09:00", "12:00");
			Assert.IsFalse(range2.OverlapsWith(range1));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_OverlapsWithReturnsTrueWhenTwoStartIsSameAsOne()
		{
			ScheduleRange range1 = new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange range2 = new ScheduleRange("Mo", "09:00", "15:00");
			Assert.IsTrue(range2.OverlapsWith(range1));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_OverlapsWithReturnsTrueWhenTwoStartIsBetweenOneStartAndEnd()
		{
			ScheduleRange range1 = new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange range2 = new ScheduleRange("Mo", "10:00", "15:00");
			Assert.IsTrue(range2.OverlapsWith(range1));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_OverlapsWithReturnsTrueWhenTwoEndIsBetweenOneStartAndEnd()
		{
			ScheduleRange range1 = new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange range2 = new ScheduleRange("Mo", "06:00", "11:00");
			Assert.IsTrue(range2.OverlapsWith(range1));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_OverlapsWithReturnsTrueWhenTwoEndIsSameAsOne()
		{
			ScheduleRange range1 = new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange range2 = new ScheduleRange("Mo", "06:00", "12:00");
			Assert.IsTrue(range2.OverlapsWith(range1));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_OverlapsWithReturnsTrueWhenTwoCompletelySurroundsOne()
		{
			ScheduleRange range1 = new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange range2 = new ScheduleRange("Mo", "00:00", "23:59");
			Assert.IsTrue(range2.OverlapsWith(range1));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_OverlapsWithReturnsTrueWhenTwoIsCompletelyWithinOne()
		{
			ScheduleRange range1 = new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange range2 = new ScheduleRange("Mo", "09:30", "11:30");
			Assert.IsTrue(range2.OverlapsWith(range1));
		}
		#endregion

		#region IsValidNow
		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_IsValidNowReturnsTrueIfNowIsWithinStartAndEndOnSameDay()
		{
			ScheduleRange range1 = new ScheduleRange(Utility.ConvertDayOfWeekToString(DateTime.Now.DayOfWeek), _startTime, _endTime);

			Assert.IsTrue(range1.IsValid(DateTime.Now));
		}

		#endregion

		#region Equality

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_TestObjectEqualToNull()
		{
			ScheduleRange r1 = new ScheduleRange("Mo", "09:00", "12:00");

			Assert.IsFalse(r1 == null);
			Assert.IsTrue(r1 != null);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_TestNullEqualToObject()
		{
			ScheduleRange r1 = new ScheduleRange("Mo", "09:00", "12:00");

			Assert.IsFalse(null == r1);
			Assert.IsTrue(null != r1);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_TestNullObjectEqualToNull()
		{
			ScheduleRange r1 = null;

			Assert.IsTrue(null == r1);
			Assert.IsFalse(null != r1);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_TestTwoObjectsWithDifferentIdsAreNotEqual()
		{
			ScheduleRange r1 = new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange r2 = new ScheduleRange("Tu", "09:00", "12:00");
			ScheduleRange r3 = new ScheduleRange("Mo", "10:00", "12:00");
			ScheduleRange r4 = new ScheduleRange("Mo", "09:00", "13:00");

			Assert.IsFalse(r1.Equals(r2));
			Assert.IsFalse(r1.Equals(r3));
			Assert.IsFalse(r1.Equals(r4));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_TestTwoObjectsWithSameIdsAreEqual()
		{
			ScheduleRange r1 = new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange r2 = new ScheduleRange("Mo", "09:00", "12:00");

			Assert.IsTrue(r1.Equals(r2));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_TestTwoObjectsWithDifferentIdsAreNotEqualByOperator()
		{
			ScheduleRange r1 = new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange r2 = new ScheduleRange("Tu", "09:00", "12:00");

			Assert.IsFalse(r1 == r2);
			Assert.IsTrue(r1 != r2);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_TestTwoObjectsWithSameIdsAreEqualByOperator()
		{
			ScheduleRange r1 = new ScheduleRange("Mo", "09:00", "12:00");
			ScheduleRange r2 = new ScheduleRange("Mo", "09:00", "12:00");

			Assert.IsTrue(r1 == r2);
			Assert.IsFalse(r1 != r2);
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_TestEqualsReturnsFalseWithDifferentObjectTypes()
		{
			ScheduleRange r1 = new ScheduleRange("Mo", "09:00", "12:00");
			Object obj = new Object();

			#pragma warning disable 0252
			Assert.IsTrue(obj != r1);
			Assert.IsFalse(obj == r1);
			#pragma warning restore
			Assert.IsFalse(r1.Equals(obj));
		}

		[TestMethod TestCategory("Objects") TestCategory("ScheduleRange")]
		public void ScheduleRange_TestGetHashCode()
		{
			ScheduleRange r1 = new ScheduleRange("Mo", "09:00", "12:00");

			Assert.AreEqual(r1.ToString().GetHashCode(), r1.GetHashCode());
		}

		#endregion
	}
}
