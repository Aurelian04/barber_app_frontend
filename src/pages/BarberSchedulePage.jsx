import { useEffect, useState } from "react"
import api from "../api/axios"
import { MESSAGES } from "../messages"
import FormError from "../components/FormError"

const days = {
    1: "Monday",
    2: "Tuesday",
    3: "Wednesday",
    4: "Thursday",
    5: "Friday",
    6: "Saturday",
    7: "Sunday"
}

function BarberSchedulePage() {
    const [loading, setLoading] = useState(true)
    const [weeklySchedule, setWeeklySchedule] = useState([])
    const [errors, setErrors] = useState({})
    const [startTime, setStartTime] = useState("")
    const [endTime, setEndTime] = useState("")
    const [weekday, setWeekday] = useState(1)
    const [weeklyScheduleError, setWeeklyScheduleError] = useState({})
    const [weeklyScheduleLoading, setWeeklyScheduleLoading] = useState(false)
    const [lunchStartTime, setLunchStartTime] = useState("")
    const [lunchEndTime, setLunchEndTime] = useState("")
    const [weeklyScheduleId, setWeeklyScheduleId] = useState("")
    const [lunchError, setLunchError] = useState({})
    const [lunchLoading, setLunchLoading] = useState(false)
    const [lunchBreak, setLunchBreak] = useState([])

    async function fetchWeeklySchedule() {

        setErrors({})
        setLoading(true)

        try {
            const response = await api.get("barber/weekly-schedules/")
            setWeeklySchedule(response.data)
        } catch (error) {
            if (error.response) {
                setErrors({ general: error.response.data.detail || MESSAGES.genericError })
            } else {
                setErrors({ general: MESSAGES.networkError })
            }
        } finally {
            setLoading(false)
        }
    }
    useEffect(() => {
        fetchWeeklySchedule()
    }, [])

    async function handleWeeklyScheduleSubmit(e) {
        e.preventDefault()

        setWeeklyScheduleError({})
        setWeeklyScheduleLoading(true)
        
        try{
            const data ={
                weekday,
                start_time: startTime,
                end_time: endTime
            }

            await api.post("barber/weekly-schedules/", data)
            await fetchWeeklySchedule()

            setWeekday(1)
            setStartTime("")
            setEndTime("")

        } catch(error) {
            if(error.response){
                setWeeklyScheduleError(error.response.data)
            } else {
                setWeeklyScheduleError({ general: MESSAGES.networkError })
            }
        } finally {
            setWeeklyScheduleLoading(false)
        }
    }

    async function handleSubmitLunchBreak(e) {
        e.preventDefault()

        setLunchError({})
        setLunchLoading(true)

        try{
            const data = {
                weekly_schedule: weeklyScheduleId,
                start_time: lunchStartTime,
                end_time: lunchEndTime,
            }

            await api.post("barber/lunch-breaks/", data)
            
            setWeeklyScheduleId("")
            setLunchStartTime("")
            setLunchEndTime("")
        } catch(error) {
            if (error.response){
                setLunchError(error.response.data)
            } else {
                setLunchError({ general: MESSAGES.networkError})
            }
        } finally {
            setLunchLoading(false)
        }
    }

    return (
        <div>
            <div>
                {loading && <p>Loading...</p>}
                {weeklySchedule.length > 0 && <p>Your schedules are:</p>}
            </div>

            <FormError error={errors.general} />
            {!loading && !errors.general && weeklySchedule.length === 0 && <p>You haven't set a schedule yet.</p>}

            <div>
                {weeklySchedule.map((weeklySchedule) => {
                    return (
                        <div key={weeklySchedule.id}>
                            {days[weeklySchedule.weekday]}
                            {" "}
                            {weeklySchedule.start_time.slice(0, 5)} - {weeklySchedule.end_time.slice(0, 5)}
                        </div>
                    )
                })}
            </div>

            <div>
                <form onSubmit={handleWeeklyScheduleSubmit}>
                    <div>
                        <label htmlFor="weekday">Weekday</label>
                        <select id="weekday" value={weekday} onChange={(e) => setWeekday(Number(e.target.value))}>
                            <option value={1}>Monday</option>
                            <option value={2}>Tuesday</option>
                            <option value={3}>Wednesday</option>
                            <option value={4}>Thursday</option>
                            <option value={5}>Friday</option>
                            <option value={6}>Saturday</option>
                            <option value={7}>Sunday</option>
                        </select>
                        < FormError error={weeklyScheduleError.weekday} />
                    </div>

                    <div>
                        <label htmlFor="startTime">Start Time</label>
                        <input id="startTime" type="time" value={startTime} onChange={(e) => setStartTime(e.target.value)} />
                        <FormError error={weeklyScheduleError.start_time} />
                    </div>

                    <div>
                        <label htmlFor="endTime">End Time</label>
                        <input id="endTime" type="time" value={endTime} onChange={(e) => setEndTime(e.target.value)} />
                        <FormError error={weeklyScheduleError.end_time} />
                    </div>

                    <button type="submit" disabled={weeklyScheduleLoading}>
                        {weeklyScheduleLoading ? "Adding..." : "Add"}
                    </button>

                </form>

                <FormError error={weeklyScheduleError.non_field_errors} />
                <FormError error={weeklyScheduleError.detail} />
                <FormError error={weeklyScheduleError.general} />
                <FormError error={weeklyScheduleError.__all__} />

            </div>

            <div>
                <h3>Set your lunch break</h3>
                <form onSubmit={handleSubmitLunchBreak}>
                    <div>
                        <label htmlFor="lunchBreak">Set your lunch break: </label>
                        <select id="lunchBreak" value={weeklyScheduleId} onChange={(e) => setWeeklyScheduleId(e.target.value)}>
                            <option value={""}>Choose a schedule</option>
                            {weeklySchedule.map((schedule) => {
                                return(
                                    <option value={schedule.id} key={schedule.id}>Schedule
                                    {" "}
                                    {days[schedule.weekday]}
                                    {" "}
                                    {schedule.start_time.slice(0,5)} - {schedule.end_time.slice(0,5)}
                                    </option>
                                )
                            })}
                        </select>
                        <FormError error={lunchError.weekly_schedule} />
                    </div>

                    <div>
                        <label htmlFor="lunchStartTime">Lunch break start time</label>
                        <input id="lunchStartTime" type="time" value={lunchStartTime} onChange={(e) => setLunchStartTime(e.target.value)} />
                        <FormError error={lunchError.start_time} />
                    </div>

                    <div>
                        <label htmlFor="lunchEndTime">Lunch Break end time</label>
                        <input id="lunchEndTime" type="time" value={lunchEndTime} onChange={(e) => setLunchEndTime(e.target.value)} />
                        <FormError error={lunchError.end_time} />
                    </div>

                    <button type="submit" disabled={lunchLoading}>
                        {lunchLoading ? "Sending lunch break...": "Send lunch break"}
                    </button>

                    <FormError error={lunchError.non_field_errors}/>
                    <FormError error={lunchError.detail}/>
                    <FormError error={lunchError.general}/>
                    <FormError error={lunchError.__all__}/>
                </form>
            </div>

        </div>
    )
}
export default BarberSchedulePage