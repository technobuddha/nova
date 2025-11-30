using System;
using System.Collections.Generic;
using Eliza.Nova.Common.ApplicationContent.Objects.Applications;
using Eliza.Nova.Common.ApplicationContent.Objects.Definitions;
using Eliza.Nova.Common.ApplicationContentTests.Support;
using Microsoft.VisualStudio.TestTools.UnitTesting;

namespace Eliza.Nova.Common.ApplicationContentTests.UnitTests
{
	[TestClass]
	public class ScheduleTestFixture
	{
		private static readonly		string	_startTime		= "00:00";
		private static readonly		string	_endTime		= "23:59:59";
		private static readonly		string	_daysOfTheWeek	= "MoTuWeThFrSaSu";

		[TestMethod TestCategory("Schedule") TestCategory("Objects")]
		public void Schedule_CanCreateWithName()
		{
			Schedule	schedule	= new Schedule("Schedule");
			Assert.IsNotNull(schedule);
		}

		[TestMethod TestCategory("Schedule") TestCategory("Objects")]
		public void Schedule_CanCreateWithNameAndAListOfRanges()
		{
			List<ScheduleRange> ranges		= new List<ScheduleRange>{ new ScheduleRange(_daysOfTheWeek, _startTime, _endTime) };
			Schedule	schedule	= new Schedule("Schedule", ranges);

			Assert.IsNotNull(schedule);
			Assert.AreSame(ranges[0], schedule.Ranges[0]);
		}

		[TestMethod TestCategory("Schedule") TestCategory("Objects")]
		public void Schedule_CanCreateWithNameAndGmtTimeShiftAsDouble()
		{
			Schedule	schedule	= new Schedule("Schedule", -5.0d);

			Assert.IsNotNull(schedule);
			Assert.AreEqual("Schedule", schedule.Name);
			Assert.AreEqual(-5.0d, schedule.GMTTimeShift.TotalHours);
		}

		[TestMethod TestCategory("Schedule") TestCategory("Objects")]
		public void Schedule_CanCreateWithNameAndGmtTimeShiftAsTimeSpan()
		{
			TimeSpan	gts			= new TimeSpan(-5, 0, 0);
			Schedule	schedule	= new Schedule("Schedule", gts);

			Assert.IsNotNull(schedule);
			Assert.AreEqual("Schedule", schedule.Name);
			Assert.IsTrue(gts.Equals(schedule.GMTTimeShift));
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		public void Schedule_CanSetGmtTimeShift()
		{
			TimeSpan	gts			= new TimeSpan(-6, 0, 0);
			Schedule	schedule	= new Schedule("Schedule");

			schedule.GMTTimeShift = gts;

			Assert.IsTrue(gts.Equals(schedule.GMTTimeShift));
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		[ExpectedException(typeof(InvalidOperationException))]
		public void Schedule_CreateWithOverlappingRangesThrowsAnException()
		{
			List<ScheduleRange> ranges		= new List<ScheduleRange>{ new ScheduleRange("MoTu", _startTime, _endTime), new ScheduleRange("TuWe", _startTime, _endTime) };
			Schedule	schedule	= new Schedule("Schedule", ranges);
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		public void Schedule_IsValidNowReturnsFalseWhenThereAreNoRanges()
		{
			Application app = TestApplication.CreateApplication();
			DefinitionResolver resolver = new DefinitionResolver(app);
			resolver.SetValue("System Date", "01-01-2000");

			Schedule	schedule	= new Schedule("Schedule");
			Assert.IsFalse(schedule.ResolveValue(resolver).AsBoolean());
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		public void Schedule_IsValidNowReturnsFalseWhenThereAreRangeButNoneAreValid()
		{
			Application app = TestApplication.CreateApplication();
			DefinitionResolver resolver = new DefinitionResolver(app);
			DateTime	yesterday	= DateTime.Now.AddDays(-1);
			List<ScheduleRange>	ranges		= new List<ScheduleRange> { new ScheduleRange(Utility.ConvertDayOfWeekToString(yesterday.DayOfWeek), "00:00", "23:59") };
			Schedule	schedule	= new Schedule("Schedule", ranges);

			Assert.IsFalse(schedule.ResolveValue(resolver).AsBoolean());
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		public void Schedule_IsValidNowReturnsTrueWhenThereIsAValidRange()
		{
			Application app = TestApplication.CreateApplication();
			DefinitionResolver resolver = new DefinitionResolver(app);
			List<ScheduleRange>	ranges		= new List<ScheduleRange> { new ScheduleRange(Utility.ConvertDayOfWeekToString(DateTime.Now.DayOfWeek), "00:00", "23:59") };
			Schedule	schedule	= new Schedule("Schedule", ranges);
			Assert.IsTrue(schedule.ResolveValue(resolver).AsBoolean());
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		public void Schedule_ToStringReturnEmptyStringForAScheduleWithNoRanges()
		{
			Schedule	schedule	= new Schedule("Schedule");
			Assert.AreEqual(string.Empty, schedule.ToString());
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		public void Schedule_ToStringReturnsStringForAScheduleWithARange()
		{
			List<ScheduleRange>	ranges		= new List<ScheduleRange> { new ScheduleRange("Mo", "09:00", "18:30") };
			Schedule	schedule	= new Schedule("Schedule", ranges);
			Assert.AreEqual(schedule.ToString(), "Schedule:\r\n\tMo from 09:00 to 18:30");
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		public void Schedule_AddRangeWithRangeArgument()
		{
			ScheduleRange		range		= new ScheduleRange(_daysOfTheWeek, _startTime, _endTime);
			Schedule	schedule	= new Schedule("Schedule");

			schedule.AddRange(range);
			Assert.IsTrue(schedule.Ranges[0].Equals(range));
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		public void Schedule_AddRangeWithStringArgument()
		{
			ScheduleRange		range		= new ScheduleRange(_daysOfTheWeek, _startTime, _endTime);
			Schedule	schedule	= new Schedule("Schedule");

			schedule.AddRange(_daysOfTheWeek, _startTime, _endTime);
			Assert.IsTrue(schedule.Ranges[0].Equals(range));
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		[ExpectedException(typeof(InvalidOperationException))]
		public void Schedule_AddRangeThrowsInvalidOperationExceptionWhenTwoRangesOverlap()
		{
			Schedule	schedule	= new Schedule("Schedule");

			schedule.AddRange("Mo", "09:00", "18:30");
			schedule.AddRange("Mo", "15:30", "18:30");
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		public void Schedule_AddRangeDoesNothingWhenSameRangeIsAddedASecondTime()
		{
			Schedule	schedule	= new Schedule("Schedule");
			schedule.AddRange("Mo", "09:00", "18:30");
			schedule.AddRange("Mo", "09:00", "18:30");

			Assert.IsTrue(schedule.Ranges.Count == 1);
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		public void Schedule_AddRangeSucceedsInAddingTwoNonOverlappingRanges()
		{
			Schedule	schedule	= new Schedule("Schedule");
			schedule.AddRange("Mo", "09:00", "18:30");
			schedule.AddRange("Tu", "09:00", "18:30");
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		[ExpectedException(typeof(ArgumentNullException))]
		public void Schedule_AddingANullRangeThrowsAnException()
		{
			Schedule	schedule	= new Schedule("Schedule");
			schedule.AddRange(null);
		}

		[TestMethod TestCategory("Objects") TestCategory("Schedule")]
		public void Schedule_CanSetName()
		{
			Schedule	schedule	= new Schedule("Schedule");
			schedule.Name = "NewName";
			Assert.AreEqual(schedule.Name, "NewName");
		}
	}
}

