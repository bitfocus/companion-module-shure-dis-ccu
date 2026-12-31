# Shure DIS-CCU

Controls Shure DIS-CCU central control units, which are used with Microflex wired conference systems.

## Configuration

- **Address**: the IP address or hostname of the CCU.

The module uses port 3142.

## Actions

- **Turn Mic On**, **Turn Mic Off** and **Toggle Mic** by seat number
- **Request Mic On** and **Request Mic Off** by seat number
- **Turn All Mics Off** and **Turn All Delegate Mics Off**
- **Mute All Delegate Mics** and **Unmute All Delegate Mics**
- **Set Mic Priority**, **Set Mic Speaker Attenuation** and **Set Mic Attenuation**

## Feedbacks

- **Mic is on**
- **Mic is requested**
- **Colour by seat state (active or passive)**

To do something when a mic turns on, create a trigger in Companion that uses the **Mic is on** feedback as its condition.

## Variables

For each seat the CCU reports, for example seat 1:

- `seat_1_name`
- `seat_1_state`: active or passive.
- `seat_1_micstatus`: On or Off.
- `seat_1_micrequest`: On or Off.

## Presets

The presets toggle the mics of seats 1 to 50, and show their names and states.
