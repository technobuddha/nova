using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using Eliza.Nova.Common.ApplicationContent.Serialization;
using Npgsql;
using NpgsqlTypes;
using Eliza.Nova.Common.ApplicationContent.Objects.ReviewNotes;

namespace Eliza.Nova.Common.NovaDataAccess.ReviewNotes
{
	public static class ReviewNoteDataAccess
	{
		public static void Create(int applicationID, Guid componentID, string summary, string description, string creator, string created)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				ReviewNote	 note;

				using(NpgsqlCommand cmd = conn.CreateCommand())
				{
					cmd.CommandText	= @"SELECT COALESCE(MAX(sequence)+1, 0) FROM reviewnotes WHERE applicationid = :applicationid AND componentid = :componentid";
					cmd.Parameters.Add(PostgreSQLClient.Parameter("applicationid",	NpgsqlDbType.Integer,	applicationID));
					cmd.Parameters.Add(PostgreSQLClient.Parameter("componentid",	NpgsqlDbType.Uuid,		componentID));

					note	= new ReviewNote(componentID, (int)cmd.ExecuteScalar(), summary, description, creator, created);
				}

				using(NpgsqlCommand cmd = conn.CreateCommand())
				{
					cmd.CommandText	= @"INSERT INTO reviewnotes(applicationid, componentid, sequence, json) VALUES(:applicationid, :componentid, :sequence, :json)";

					cmd.Parameters.Add(PostgreSQLClient.Parameter("applicationid",	NpgsqlDbType.Integer,	applicationID));
					cmd.Parameters.Add(PostgreSQLClient.Parameter("componentid",	NpgsqlDbType.Uuid,		note.ComponentID));
					cmd.Parameters.Add(PostgreSQLClient.Parameter("sequence",		NpgsqlDbType.Integer,	note.Sequence));
					cmd.Parameters.Add(PostgreSQLClient.Parameter("json",			NpgsqlDbType.Json,		BasicSerializer.SerializeToJson(note)));
					cmd.ExecuteNonQuery();
				}
				conn.Close();
			}
		}

		public static List<ReviewNote> GetApplicationNotes(int applicationID)
		{
			var	reviews	= new List<ReviewNote>();

			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(NpgsqlCommand cmd = conn.CreateCommand())
				{
					cmd.CommandText	= @"SELECT json FROM reviewnotes WHERE applicationid = :applicationid AND active = TRUE ORDER BY componentid, sequence";
					cmd.Parameters.Add(PostgreSQLClient.Parameter("applicationid",	NpgsqlDbType.Integer,	applicationID));

					using(NpgsqlDataReader reader = cmd.ExecuteReader())
					{
						while(reader.Read())
						{
							string	json	= reader.IsDBNull(0) ? null : reader.GetString(0);

							reviews.Add(BasicSerializer.DeserializeFromJson<ReviewNote>(json));
						}
						reader.Close();
					}
				}
				conn.Close();
			}

			return reviews;
		}

		public static void Resolve(int applicationID, Guid componentID, int sequence, string resolution, string username, string timestamp)
		{
			using(NpgsqlConnection conn = PostgreSQLClient.Connect())
			{
				using(var trans = conn.BeginTransaction())
				{
					ReviewNote reviewNote;

					using(NpgsqlCommand cmd = conn.CreateCommand())
					{
						cmd.CommandText	= @"SELECT json FROM reviewnotes WHERE applicationid = :applicationid AND componentid = :componentid AND sequence = :sequence";

						cmd.Parameters.Add(PostgreSQLClient.Parameter("applicationid",	NpgsqlDbType.Integer,	applicationID));
						cmd.Parameters.Add(PostgreSQLClient.Parameter("componentid",	NpgsqlDbType.Uuid,		componentID));
						cmd.Parameters.Add(PostgreSQLClient.Parameter("sequence",		NpgsqlDbType.Integer,	sequence));

						reviewNote	= BasicSerializer.DeserializeFromJson<ReviewNote>((string)cmd.ExecuteScalar());
					}

					reviewNote.IsResolved	= true;
					reviewNote.Resolution	= resolution;
					reviewNote.Resolver		= username;
					reviewNote.Resolved		= timestamp;

					using(NpgsqlCommand cmd = conn.CreateCommand())
					{
						cmd.CommandText	= @"UPDATE reviewnotes SET json = :json, active = FALSE, updated = NOW() WHERE applicationid = :applicationid AND componentid = :componentid AND sequence = :sequence";

						cmd.Parameters.Add(PostgreSQLClient.Parameter("applicationid",	NpgsqlDbType.Integer,	applicationID));
						cmd.Parameters.Add(PostgreSQLClient.Parameter("componentid",	NpgsqlDbType.Uuid,		componentID));
						cmd.Parameters.Add(PostgreSQLClient.Parameter("sequence",		NpgsqlDbType.Integer,	sequence));
						cmd.Parameters.Add(PostgreSQLClient.Parameter("json",			NpgsqlDbType.Json,		BasicSerializer.SerializeToJson(reviewNote)));
						cmd.ExecuteNonQuery();
					}

					trans.Commit();
				}

				conn.Close();
			}
		}
	}
}
