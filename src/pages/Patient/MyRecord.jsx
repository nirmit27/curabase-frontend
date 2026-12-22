import React, { useEffect, useState } from "react";
import { FileText, UserCircle } from "lucide-react";

import Header from "../../components/Header";

import { fetchMyRecord } from "../../services/api";
import { useAuth } from "../../services/useAuth";

import { formatDate, getBMIColor } from "../../utils/helpers";

export default function MyRecord() {
  const [record, setRecord] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { user } = useAuth();

  useEffect(() => {
    const loadRecord = async () => {
      try {
        const data = await fetchMyRecord();
        setRecord(data);
      } catch (err) {
        const status = err?.response?.status;
        if (status === 404) {
          setError("No patient record is associated with your account yet.");
          setRecord(null);
        } else if (status === 403) {
          setError("You are not allowed to view this record.");
        } else {
          const detail = err?.response?.data?.detail;
          setError(
            typeof detail === "string"
              ? detail
              : "Unable to load your record.",
          );
        }
      } finally {
        setLoading(false);
      }
    };

    if (user?.email) {
      loadRecord();
    } else {
      setLoading(false);
      setError("Your account details are missing.");
    }
  }, [user?.email]);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header title="My Record" />

      <div className="flex-1 p-6">
        <div className="mx-auto max-w-4xl space-y-4">
          <div className="rounded-2xl bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-blue-100 p-3 text-blue-600">
                <UserCircle size={24} />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-800">
                  Welcome back, {user?.username || "Patient"}
                </h2>
                <p className="text-sm text-slate-500">
                  You can view only your own patient record here.
                </p>
              </div>
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
              Loading your record...
            </div>
          ) : error ? (
            <div className="rounded-2xl bg-white p-8 text-center text-sm text-red-600 shadow-sm">
              {error}
            </div>
          ) : record ? (
            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
                <div>
                  <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">
                    Patient Overview
                  </p>
                  <h3 className="mt-1 text-2xl font-bold text-slate-800">
                    {record.name}
                  </h3>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-sm font-semibold ${getBMIColor(record.verdict)}`}
                >
                  {record.verdict}
                </span>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <FileText size={16} />
                    <span className="text-sm font-medium">Patient ID</span>
                  </div>
                  <p className="mt-2 text-lg font-semibold text-slate-800">
                    {record.pid}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-medium text-slate-500">
                    Email
                  </div>
                  <p className="mt-2 text-lg font-semibold text-slate-800">
                    {record.email || "Not provided"}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-medium text-slate-500">Age</div>
                  <p className="mt-2 text-lg font-semibold text-slate-800">
                    {record.age}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-medium text-slate-500">
                    Gender
                  </div>
                  <p className="mt-2 text-lg font-semibold text-slate-800">
                    {record.gender}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-medium text-slate-500">
                    Height
                  </div>
                  <p className="mt-2 text-lg font-semibold text-slate-800">
                    {record.height} m
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-medium text-slate-500">
                    Weight
                  </div>
                  <p className="mt-2 text-lg font-semibold text-slate-800">
                    {record.weight} kg
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-medium text-slate-500">BMI</div>
                  <p className="mt-2 text-lg font-semibold text-slate-800">
                    {record.bmi}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="text-sm font-medium text-slate-500">
                    Date of Admission
                  </div>
                  <p className="mt-2 text-lg font-semibold text-slate-800">
                    {formatDate(record.date_of_admission)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
              No record is available for your account yet.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
