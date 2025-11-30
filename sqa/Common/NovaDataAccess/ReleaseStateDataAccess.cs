
using Eliza.Nova.Common.ApplicationContent.Objects.ReleaseStates;
using Npgsql;
using NpgsqlTypes;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace Eliza.Nova.Common.NovaDataAccess.ReleaseStates
{
	public class ReleaseStateDataAccess
	{
		#region Fields
		private static Dictionary<int, ReleaseState> _cache = new Dictionary<int, ReleaseState>();
		private static bool _cacheLoaded = false;
		#endregion

		#region Properties
		public static IDictionary<int, ReleaseState> Cache
		{
			get
			{
				if (!_cacheLoaded)
					LoadCache();
				return _cache;
			}
		}
		public static bool CacheLoaded { get { return _cacheLoaded; } }
		#endregion

		#region Methods
		/// <summary>
		/// The Cache will omit items marked deleted.
		/// </summary>
		/// <param name="callback"></param>
		public static void LoadCache(Action callback = null)
		{
			if (!_cacheLoaded)
			{
				lock (_cache)
				{
					using (NpgsqlConnection conn = PostgreSQLClient.Connect())
					{
						using (NpgsqlCommand command = new NpgsqlCommand { CommandText = "SELECT id, name FROM releasestates WHERE deleted = False", Connection = conn })
						{
							using (NpgsqlDataReader reader = command.ExecuteReader())
							{
								while (reader.Read())
								{
									ReleaseState releaseState = new ReleaseState(reader.GetInt32(0), reader.GetString(1));
									_cache.Add(releaseState.Id, releaseState);
								}
							}
						}
						conn.Close();
					}

					_cacheLoaded = true;
				}
			}

			if (callback != null)
				callback();
		}

		public static bool Contains(int id)
		{
			return Cache.ContainsKey(id);
		}

		public static ReleaseState Load(int id)
		{
			if (Cache.ContainsKey(id))
				return Cache[id];
			else
				return null;
		}

		/// <summary>
		/// Will Update or Insert. To Insert, the ID must be 0.
		/// If ID is 0, it always checks for existing Deleted record
		/// and restores it instead of creating a new record.
		/// </summary>
		/// <param name="releaseState"></param>
		public static void Save(ReleaseState releaseState)
		{
			lock (Cache)
			{
				using (NpgsqlConnection conn = PostgreSQLClient.Connect())
				{
					if (Cache.ContainsKey(releaseState.Id))
					{
						Update(releaseState, conn);
					}
					else
					{
						// If the name matches a deleted record's name, then simply restore that record
						// If it matches a non-deleted record, no change except to update its ID
						string commandText = "SELECT * FROM releasestates WHERE name = :name";

						int existingState = 0;	// 0 = none, 1 = exists, 2 = exists and deleted
						using (NpgsqlCommand command = new NpgsqlCommand { CommandText = commandText, Connection = conn })
						{
							command.Parameters.Add(PostgreSQLClient.Parameter("name", NpgsqlDbType.Text, releaseState.Name ));

							using (NpgsqlDataReader reader = command.ExecuteReader())
							{
								if (reader.Read())
								{
									// Already exists
									releaseState.Id = Convert.ToInt32(reader["id"]);
									if (Convert.ToBoolean(reader["deleted"]))
									{
										releaseState.Deleted = false;
										existingState = 2;
									}
									else
										existingState = 1;
								}
							}
						}

						// only separated to allow the above command to finish so the connection can be reused.
						if (existingState > 0)
						{
							if (existingState == 2)
							{
								Update(releaseState, conn);
							}
							return;
						}

						using (NpgsqlCommand c = new NpgsqlCommand("SELECT nextval('releasestates_id_seq')", conn))
						{
							releaseState.Id = (int)(long)c.ExecuteScalar();
						}

						using (NpgsqlCommand c = new NpgsqlCommand("INSERT INTO releasestates(id, name) VALUES(:id, :name)", conn))
						{
							c.Parameters.Add(PostgreSQLClient.Parameter("id", NpgsqlDbType.Integer, releaseState.Id ));
							c.Parameters.Add(PostgreSQLClient.Parameter("name", NpgsqlDbType.Text, releaseState.Name ));
							c.ExecuteNonQuery();
							Cache.Add(releaseState.Id, releaseState);
						}

						/*
												using (NpgsqlCommand command = new NpgsqlCommand
												{
													CommandText = "select * from CreateReleaseState(:name)",
													Connection = conn })
												{
													command.Parameters.Add(PostgreSQLClient.Parameter("name", NpgsqlDbType.Text, releaseState.Name ));

													using (NpgsqlDataReader reader = command.ExecuteReader())
													{
														if (reader.Read())
														{
															releaseState.Id = reader.GetInt32(0);
															Cache.Add(releaseState.Id, releaseState);
														}
													}
												}
						*/
					}
					conn.Close();
				}
			}
		}

		private static void Update(ReleaseState releaseState, NpgsqlConnection conn)
		{
			//NOTE: Caller should lock Cache
			using (NpgsqlCommand command = new NpgsqlCommand
			{
				CommandText = "UPDATE releasestates SET name = :name, deleted = :deleted WHERE id = :id",
				Connection = conn
			})
			{
				command.Parameters.Add(PostgreSQLClient.Parameter("id", NpgsqlDbType.Integer, releaseState.Id ));
				command.Parameters.Add(PostgreSQLClient.Parameter("name", NpgsqlDbType.Text, releaseState.Name ));
				command.Parameters.Add(PostgreSQLClient.Parameter("deleted", NpgsqlDbType.Boolean, releaseState.Deleted ));
				command.ExecuteNonQuery();
			}

			if (releaseState.Deleted)
				Cache.Remove(releaseState.Id);
			else
				Cache[releaseState.Id] = releaseState;
		}

		public static void Delete(ReleaseState releaseState)
		{
			releaseState.Deleted = true;
			Save(releaseState);
		}
		#endregion

		#region UpgradeDatabase
		/// <summary>
		/// Associated with version 17.1. Lacks the Deleted column.
		/// </summary>
		public static void CreateTable(NpgsqlConnection conn)
		{
			using (NpgsqlCommand command = new NpgsqlCommand(
@"
CREATE TABLE releasestates
(
  id serial NOT NULL,
  name text NOT NULL,
  CONSTRAINT releasestates_pkey PRIMARY KEY (id)
)
WITH (
  OIDS=FALSE
);
", conn))
				command.ExecuteNonQuery();
		}

		/// <summary>
		/// Associated with version 18.3. Lacks the Deleted column.
		/// </summary>
		public static void AddDeletedColumnToTable(NpgsqlConnection conn)
		{
			using (NpgsqlCommand command = new NpgsqlCommand(
@"
ALTER TABLE releasestates
  ADD COLUMN ++deleted++ boolean NOT NULL DEFAULT False;
".Replace("++", "\""), conn))
				command.ExecuteNonQuery();
		}
		/// <summary>
		/// Associated with version 18.3. Lacks the idx_name_deleted index.
		/// </summary>
		public static void AddIndexNameDeletedToTable(NpgsqlConnection conn)
		{
			//NOTE: idx_releasestates_name was added in 18.2.
			using (NpgsqlCommand command = new NpgsqlCommand(
@"
CREATE UNIQUE INDEX idx_name_deleted
  ON releasestates
  USING btree
  (name COLLATE pg_catalog.++default++, deleted DESC);
".Replace("++", "\""), conn))
				command.ExecuteNonQuery();
		}

/*
		/// <summary>
		/// Associated with version 18.3. Adds stored proc CreateReleaseState.
		/// </summary>
		public static void AddProcCreateReleaseState(NpgsqlConnection conn)
		{
			using (NpgsqlCommand command = new NpgsqlCommand(
@"
CREATE OR REPLACE FUNCTION ++CreateReleaseState++(name text)
  RETURNS integer AS
BEGIN 
INSERT INTO releasestates(name) VALUES(name);
SELECT currval(pg_get_serial_sequence('releasestates','id'));
END;
".Replace("++", "\""), conn))
				command.ExecuteNonQuery();
		}
*/
		#endregion

	}
}
